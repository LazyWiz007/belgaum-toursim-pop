import raw from "@/content/osm-nearby.json";
import { DESTINATIONS } from "@/content/destinations";
import {
  DISTRICT_CENTRE,
  haversineKm,
  estimateRoadKm,
  estimateDriveMinutes,
  mapsPin,
  type LatLng,
} from "@/lib/geo";
import { findPlace, findTaluk } from "./resolve";

/**
 * The practical half of the assistant: bus stands, ATMs, petrol pumps.
 *
 * ── WHY THIS EXISTS SEPARATELY ──────────────────────────────────────────
 *
 * The department's list answers "what is worth seeing". It does not answer
 * "where do I catch a bus from Gokak", "is there a petrol pump before
 * Kittur", "nearest ATM" — the questions a visitor actually has once they
 * are moving. Those are facts volunteers map correctly and no tourism
 * department maintains, so they come from OpenStreetMap.
 *
 * ── SERVER ONLY. THIS MUST NEVER REACH A PHONE ──────────────────────────
 *
 * `content/osm-nearby.json` is ~280 KB. `lib/local-guide/answer.ts` runs in
 * the BROWSER as the offline fallback, so it must not import this file —
 * importing it there would put a quarter of a megabyte of JSON into the
 * page bundle of a site built for slow connections. This module is imported
 * only by `app/api/ask/route.ts`. If the route is down, the visitor loses
 * these answers and keeps everything else; if this shipped to the client,
 * every visitor would pay for them whether they asked or not.
 *
 * ── WHAT IT DELIBERATELY DOES NOT DO ────────────────────────────────────
 *
 * No opening hours — 13 of 2,182 points carry them, so quoting them would
 * be worse than silence. No "best" anything: OSM records where a sweet shop
 * is, never whether its kunda is good, and inventing a verdict on a
 * government site is not ours to do.
 */

type Point = {
  /** OSM element id, for attribution and de-duplication. */
  i: string;
  /** Name, or null where the kind is useful without one (an ATM, a toilet). */
  n: string | null;
  k: string;
  /** Kannada name, where mapped. */
  kn: string | null;
  /** Street address fragment, where mapped. */
  a: string | null;
  /** Operator or brand. */
  t: string | null;
  y: number;
  x: number;
};

const DATA = raw as { note: string; places: Point[] };
const PLACES = DATA.places;

/**
 * Question words → the kinds they mean.
 *
 * Order matters: the first group whose pattern matches wins, so the
 * specific ones ("sweet", "kunda") sit above the general ones ("food").
 * Everything is matched on word boundaries — "station" must not fire on
 * "stationery", and "atm" must not fire inside a place name.
 */
const INTENTS: { test: RegExp; label: string; kinds: string[] }[] = [
  {
    test: /\b(atm|cash machine|withdraw|cash point)\b/,
    label: "ATMs and banks",
    kinds: ["ATM", "bank"],
  },
  {
    test: /\b(bank)\b/,
    label: "banks and ATMs",
    kinds: ["bank", "ATM"],
  },
  {
    test: /\b(petrol|diesel|fuel|pump|bunk|gas station)\b/,
    label: "petrol pumps",
    kinds: ["petrol pump"],
  },
  {
    test: /\b(bus|ksrtc|bus stand|bus stop|depot)\b/,
    label: "bus stands and stops",
    kinds: ["bus stand", "bus stop"],
  },
  {
    test: /\b(train|rail|railway|station|platform)\b/,
    label: "railway stations",
    kinds: ["railway station", "railway halt"],
  },
  {
    test: /\b(auto|rickshaw|taxi|cab)\b/,
    label: "taxi and auto stands",
    kinds: ["taxi and auto stand"],
  },
  {
    test: /\b(airport|flight|fly)\b/,
    label: "airports",
    kinds: ["airport"],
  },
  {
    test: /\b(hospital|clinic|doctor|emergency|medical|injur|accident|unwell|sick)\b/,
    label: "hospitals and clinics",
    kinds: ["hospital or clinic"],
  },
  {
    test: /\b(pharmacy|chemist|medicine|medical store)\b/,
    label: "pharmacies",
    kinds: ["pharmacy", "hospital or clinic"],
  },
  {
    test: /\b(police|thana|complaint|lost|stolen)\b/,
    label: "police stations",
    kinds: ["police station"],
  },
  {
    test: /\b(post office|courier|post)\b/,
    label: "post offices",
    kinds: ["post office"],
  },
  {
    test: /\b(toilet|washroom|restroom|loo|bathroom)\b/,
    label: "public toilets",
    kinds: ["public toilet"],
  },
  {
    test: /\b(hotel|stay|lodge|lodging|accommodation|room|sleep|overnight)\b/,
    label: "places to stay",
    kinds: ["hotel", "guest house", "hostel", "serviced apartment", "motel"],
  },
  {
    test: /\b(kunda|sweet|mithai|bakery|dessert)\b/,
    label: "sweet shops and bakeries",
    kinds: ["sweet shop", "bakery", "dairy", "ice cream"],
  },
  {
    test: /\b(breakfast|lunch|dinner|restaurant|eat|food|meal|hungry|cafe|coffee|tea|snack|thali)\b/,
    label: "places to eat",
    kinds: ["restaurant", "cafe", "street food", "bakery"],
  },
  {
    test: /\b(temple|mandir|masjid|mosque|church|dargah|basadi|worship|pray)\b/,
    label: "places of worship",
    kinds: ["place of worship"],
  },
];

/** Place-of-worship is the one kind the department's own list covers better. */
const DEFER_TO_DEPARTMENT = new Set(["place of worship"]);

function match(question: string) {
  const t = question.toLowerCase();
  return INTENTS.find((i) => i.test.test(t)) ?? null;
}

/**
 * Where to measure from.
 *
 * The visitor's own position if they shared it, else a place or taluk they
 * named, else nothing — "where is the nearest ATM" with no anchor at all is
 * unanswerable, and guessing the district centre would quietly answer a
 * different question than the one asked.
 */
function anchorOf(
  question: string,
  at: LatLng | null,
): { point: LatLng; name: string } | null {
  if (at) return { point: at, name: "your location" };

  // Not every entry in the department's list carries a coordinate.
  const place = findPlace(question);
  if (place?.coords) return { point: place.coords, name: place.name };

  const taluk = findTaluk(question.toLowerCase());
  if (taluk) {
    const inTaluk = DESTINATIONS.filter((d) => d.taluk === taluk && d.coords);
    if (inTaluk.length) {
      // The taluk's own centre of gravity, not an arbitrary first entry.
      const point = {
        lat: inTaluk.reduce((s, d) => s + d.coords!.lat, 0) / inTaluk.length,
        lng: inTaluk.reduce((s, d) => s + d.coords!.lng, 0) / inTaluk.length,
      };
      return { point, name: `${taluk} taluk` };
    }
  }

  return null;
}

/**
 * How far out to look, by kind.
 *
 * A hospital 40 km away is still the answer when you need one; a cafe 40 km
 * away is not an answer to "somewhere to eat". Anything beyond the radius is
 * dropped rather than stretched, and the caller says so.
 */
function radiusKm(kinds: string[]): number {
  if (kinds.includes("airport")) return 120;
  if (kinds.includes("railway station") || kinds.includes("hospital or clinic")) return 45;
  if (kinds.includes("bus stand")) return 30;
  return 20;
}

export type NearbyFacts = {
  label: string;
  anchor: string;
  lines: string[];
  /** True when the kind is one the department's list covers better. */
  defer: boolean;
};

/**
 * Facts for a practical question, or null when this is not one.
 *
 * Returning null is the normal case and is not a failure: the route then
 * uses the department's own answer unchanged.
 */
export function nearbyFacts(question: string, at: LatLng | null): NearbyFacts | null {
  const intent = match(question);
  if (!intent) return null;

  const anchor = anchorOf(question, at);
  if (!anchor) return null;

  const limit = radiusKm(intent.kinds);
  const wanted = new Set(intent.kinds);

  const found = PLACES.filter((p) => wanted.has(p.k))
    .map((p) => {
      const straight = haversineKm(anchor.point, { lat: p.y, lng: p.x });
      return { p, straight };
    })
    .filter((r) => r.straight <= limit)
    /**
     * Nearest first, with a name breaking a near-tie.
     *
     * Distance has to lead: an earlier version put every named point above
     * every unnamed one, which answered "nearest ATM" with a bank 22 km
     * away while an unnamed ATM sat 200 m from the visitor. A name is worth
     * something — you can ask a stranger for it — but only when the two are
     * effectively the same distance, so it only decides inside a kilometre.
     */
    .sort((a, b) => {
      if (Math.abs(a.straight - b.straight) > 1) return a.straight - b.straight;
      return Number(Boolean(b.p.n)) - Number(Boolean(a.p.n)) || a.straight - b.straight;
    })
    .slice(0, 6);

  if (!found.length) return null;

  const lines = found.map(({ p, straight }) => {
    const roadKm = Math.round(estimateRoadKm(straight) * 10) / 10;
    const mins = estimateDriveMinutes(straight);
    const name = p.n ?? `Unnamed ${p.k}`;
    const where = [p.a, p.t && p.t !== p.n ? `run by ${p.t}` : null]
      .filter(Boolean)
      .join(", ");

    return (
      `- **${name}** — ${p.k}` +
      (where ? `, ${where}` : "") +
      ` — about ${roadKm} km away, ${mins} minutes' drive` +
      ` [Open in Maps](${mapsPin({ lat: p.y, lng: p.x })})`
    );
  });

  return {
    label: intent.label,
    anchor: anchor.name,
    lines,
    defer: intent.kinds.some((k) => DEFER_TO_DEPARTMENT.has(k)),
  };
}

/** The attribution the licence requires, wherever these points are shown. */
export const OSM_NOTE = DATA.note;

/** Exported for the corpus check, not for use at runtime. */
export const OSM_COUNT = PLACES.length;

/** Kept to prove the import is reachable in the district the site covers. */
export const OSM_CENTRE: LatLng = DISTRICT_CENTRE;
