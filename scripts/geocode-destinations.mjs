/**
 * Puts coordinates on every destination.
 *
 *   npm run geocode
 *
 * The Department of Tourism's list has no lat/lng anywhere, so "what's near
 * me" is impossible without this. Coordinates come from OpenStreetMap via
 * Nominatim, once, at build time — the output is committed and this script is
 * run rarely.
 *
 * WHY TIERED QUERIES
 * Nominatim resolved only 1 of 8 sample places when given the full string
 * ("Saundatti Yellamma Temple, Saundatti, Belagavi, Karnataka, India") and 7
 * of 8 when given progressively simpler ones. Feature words — Temple, Fort,
 * Waterfall — are the main cause: OSM usually has the settlement, not the
 * monument.
 *
 * VALIDATION
 * A same-named village in another state geocodes happily, so every hit is
 * checked:
 *   - Hard: must fall inside Belagavi district's bounding box. Outside is
 *     rejected outright.
 *   - Soft: 69 of the 101 descriptions state a distance ("about 8 km from
 *     Raibag"). Straight-line distance is compared against that and flagged
 *     when it is wildly off — flagged, not rejected. Village centroids and
 *     the PDF's own "about" make small disagreements normal: Chinchali sits
 *     9.3 km from Raibag against a claimed 8 km, which is fine.
 *
 * MANUAL ENTRIES ARE NEVER OVERWRITTEN. Hand-corrected coordinates in
 * content/coordinates.json survive a re-run — that file is where the misses
 * get fixed.
 */

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { OFFICIAL_DESTINATIONS } from "../content/destinations.generated.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "content", "coordinates.json");

/**
 * Nominatim's usage policy is 1 request/second. Google has no such limit, so
 * with a key this run takes seconds rather than minutes.
 */
const OSM_THROTTLE_MS = 1100;
const GOOGLE_THROTTLE_MS = 60;
const USER_AGENT =
  "BelagaviTourism/1.0 (Karnataka Dept. of Tourism district site; build-time geocoding)";

/**
 * Belagavi district's rough envelope, generous on every side.
 * Anything outside this is a different place with the same name.
 */
const BBOX = { minLat: 15.2, maxLat: 17.0, minLng: 74.0, maxLng: 75.5 };

/** Words that describe a feature rather than a findable settlement. */
const FEATURE_WORDS =
  /\b(temple|temples|fort|waterfall|falls|matha|math|basadi|basti|kshetra|tirtha|dargah|darga|church|museum|ashram|garden|sanctuary|dam|statue|circle|wada|rock)\b/gi;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const throttle = () => sleep(process.env.GOOGLE_MAPS_API_KEY ? GOOGLE_THROTTLE_MS : OSM_THROTTLE_MS);

function inBbox(lat, lng) {
  return lat >= BBOX.minLat && lat <= BBOX.maxLat && lng >= BBOX.minLng && lng <= BBOX.maxLng;
}

export function haversineKm(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** The queries to try, most specific first. */
function queriesFor(d) {
  const bare = d.name.replace(FEATURE_WORDS, "").replace(/[,–—-]+/g, " ").replace(/\s+/g, " ").trim();
  // Multi-part names ("Doddmallur Gudda / Ashokavana") — take the first part.
  const head = bare.split(/[/|]/)[0].trim();

  /**
   * The two providers want OPPOSITE things, which is not obvious and cost a
   * bad run to discover.
   *
   * Nominatim needs all the context it can get — the full string resolves
   * about 1 in 8 and progressive simplification carries the rest.
   *
   * Google needs LESS. Naming the taluk makes it latch onto the taluk town
   * and return that instead of the village: "Alakanur, Raibag taluk,
   * Belagavi district, Karnataka" resolves to **Raibag**, while plain
   * "Alakanur, Belagavi, Karnataka" correctly finds Alakhanur. Measured
   * across seven villages, it was 7 for 7 — every one of them resolved to
   * its taluk town with the taluk in the query and to the right village
   * without it. `bounds` already keeps the search inside the district, so
   * the taluk adds nothing but a wrong attractor.
   *
   * Getting this backwards cost 13 destinations: a Google run using the
   * Nominatim ordering produced FEWER usable points than OSM had.
   */
  const out = GOOGLE_KEY
    ? [
        `${d.name}, Belagavi, Karnataka`,
        ...(bare && bare.toLowerCase() !== d.name.toLowerCase()
          ? [`${bare}, Belagavi, Karnataka`]
          : []),
        ...(head && head !== bare ? [`${head}, Belagavi, Karnataka`] : []),
        `${d.name}, Karnataka`,
      ]
    : [
        `${d.name}, ${d.taluk} taluk, Belagavi district, Karnataka`,
        `${d.name}, Belagavi, Karnataka`,
        ...(bare && bare.toLowerCase() !== d.name.toLowerCase()
          ? [`${bare}, ${d.taluk}, Belagavi, Karnataka`, `${bare}, Karnataka`]
          : []),
        ...(head && head !== bare ? [`${head}, ${d.taluk}, Belagavi, Karnataka`] : []),
      ];

  // Last resort for either provider: the taluk town itself, so the entry at
  // least has a usable neighbourhood. Marked low confidence.
  out.push(`${d.taluk}, Belagavi, Karnataka`);
  return [...new Set(out)];
}

const GOOGLE_KEY = process.env.GOOGLE_MAPS_API_KEY;

/**
 * Google Geocoding. 101 lookups against a 10,000/month free tier costs
 * nothing, and it is markedly better than OSM on small Indian villages —
 * which is most of this list.
 *
 * `bounds` biases toward Belagavi district without hard-excluding, so a
 * genuine near-boundary place still resolves and the bbox check below is
 * what actually rejects wrong matches.
 */
async function lookupGoogle(query) {
  const url =
    "https://maps.googleapis.com/maps/api/geocode/json?" +
    new URLSearchParams({
      address: query,
      components: "country:IN|administrative_area:Karnataka",
      bounds: `${BBOX.minLat},${BBOX.minLng}|${BBOX.maxLat},${BBOX.maxLng}`,
      key: GOOGLE_KEY,
    });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google Geocoding HTTP ${res.status}`);
  const json = await res.json();

  if (json.status === "ZERO_RESULTS") return null;
  if (json.status !== "OK") {
    // REQUEST_DENIED / OVER_QUERY_LIMIT are configuration problems, not
    // "this village doesn't exist" — surface them rather than swallow.
    throw new Error(`Google Geocoding ${json.status}: ${json.error_message ?? "no detail"}`);
  }

  const hit = json.results[0];
  return {
    lat: hit.geometry.location.lat,
    lng: hit.geometry.location.lng,
    type: hit.types?.[0] ?? null,
    displayName: hit.formatted_address ?? null,
    // Google tells us how precise the match is. ROOFTOP is a real point;
    // APPROXIMATE often means it fell back to the town centre.
    precision: hit.geometry.location_type ?? null,
  };
}

/** OpenStreetMap, used when there is no Google key. Free, no account. */
async function lookupOsm(query) {
  const url =
    "https://nominatim.openstreetmap.org/search?" +
    new URLSearchParams({ format: "json", limit: "1", countrycodes: "in", q: query });
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`Nominatim ${res.status} for "${query}"`);
  const json = await res.json();
  if (!Array.isArray(json) || json.length === 0) return null;
  const hit = json[0];
  return {
    lat: Number(hit.lat),
    lng: Number(hit.lon),
    type: hit.type ?? null,
    displayName: hit.display_name ?? null,
    precision: null,
  };
}

const lookup = (query) => (GOOGLE_KEY ? lookupGoogle(query) : lookupOsm(query));

/** "about 8 km from Raibag" -> { km: 8, place: "Raibag" } */
function statedDistance(description) {
  const m = description.match(/\b(?:about|approximately|around)?\s*(\d+(?:\.\d+)?)\s*km\s+(?:from|north[- ]east of|south[- ]west of|away from)\s+([A-Z][A-Za-z]+)/);
  if (!m) return null;
  return { km: Number(m[1]), place: m[2] };
}

async function main() {
  // Keep any hand-fixed entries.
  let existing = {};
  if (existsSync(OUT)) {
    try {
      existing = JSON.parse(await readFile(OUT, "utf8"));
    } catch {
      console.warn("Could not parse existing coordinates.json — starting fresh.");
    }
  }
  const manualCount = Object.values(existing).filter((e) => e.source === "manual").length;
  if (manualCount) console.log(`Keeping ${manualCount} manual entr${manualCount === 1 ? "y" : "ies"}.`);

  const result = {};
  const failures = [];
  const flagged = [];
  /** Cache reference towns so distance checks do not re-query. */
  const refs = new Map();
  /** Taluk town coordinates, looked up once each. */
  const talukRefs = new Map();

  const provider = GOOGLE_KEY ? "Google Geocoding" : "OpenStreetMap";
  console.log(`\nGeocoding ${OFFICIAL_DESTINATIONS.length} destinations via ${provider}…`);
  if (!GOOGLE_KEY) {
    console.log("No GOOGLE_MAPS_API_KEY — falling back to OSM at 1 request/second (~4 min).");
    console.log("With a key this is far more accurate on small villages, and free at this volume.\n");
  } else {
    console.log("101 lookups against a 10,000/month free tier — no cost.\n");
  }

  for (const [i, d] of OFFICIAL_DESTINATIONS.entries()) {
    const kept = existing[d.slug];
    if (kept?.source === "manual") {
      result[d.slug] = kept;
      console.log(`  ${String(i + 1).padStart(3)}. ${d.name.padEnd(34)} manual — kept`);
      continue;
    }

    let found = null;
    let usedQuery = null;
    let tier = 0;

    for (const [t, q] of queriesFor(d).entries()) {
      await throttle();
      let hit;
      try {
        hit = await lookup(q);
      } catch (err) {
        console.warn(`       ! ${String(err.message).slice(0, 80)}`);
        continue;
      }
      if (!hit) continue;
      if (!inBbox(hit.lat, hit.lng)) continue; // same name, wrong district
      found = hit;
      usedQuery = q;
      tier = t;
      break;
    }

    if (!found) {
      failures.push(d);
      console.log(`  ${String(i + 1).padStart(3)}. ${d.name.padEnd(34)} NOT FOUND`);
      continue;
    }

    // Soft check against the distance the department itself states.
    let note = null;
    let contradicted = false;
    const claim = statedDistance(d.description);
    if (claim) {
      let ref = refs.get(claim.place);
      if (ref === undefined) {
        await throttle();
        try {
          const r = await lookup(`${claim.place}, Belagavi, Karnataka`);
          ref = r && inBbox(r.lat, r.lng) ? r : null;
        } catch {
          ref = null;
        }
        refs.set(claim.place, ref);
      }
      if (ref) {
        const straight = haversineKm(found, ref);
        // Road distance always exceeds straight-line, and "about" is loose —
        // so only a gross disagreement is worth a human's attention.
        if (straight > claim.km * 1.6 + 5 || straight < claim.km * 0.3) {
          note = `stated ~${claim.km} km from ${claim.place}, geocoded ${straight.toFixed(1)} km straight-line`;
          flagged.push({ d, note });
        }
        /**
         * A gross OVER-shoot means we found a different place with the same
         * name, somewhere else in the district — the one failure mode that
         * actually sends someone to the wrong village. Downgrade it so no
         * Directions button is offered; the page falls back to a Maps
         * search, which is honest.
         *
         * Only over-shoots. An under-shoot is usually an artefact of the
         * place being named after its own reference point ("Nagaragali,
         * about 4 km from Nagaragali" geocodes to 0.0 km, correctly).
         */
        if (straight > claim.km * 2 + 5) contradicted = true;
      }
    }

    // The final query is the taluk-town fallback: right area, wrong point.
    const isTalukFallback = tier === queriesFor(d).length - 1;

    /**
     * Did an earlier query ALSO land on the taluk town? Google answers
     * almost any query with something plausible, so a specific query can
     * still come back with the town. That is the real failure, and it is
     * measurable: geocode the town and compare points.
     *
     * This replaces treating `APPROXIMATE` as failure, which was wrong and
     * expensive. For an Indian village APPROXIMATE is the NORMAL precision
     * — a village is an area, so its centroid is never ROOFTOP. Rejecting
     * it marked 77 of 101 unusable when only a handful genuinely were.
     */
    let isTalukTown = false;
    if (!isTalukFallback && d.taluk) {
      if (!talukRefs.has(d.taluk)) {
        try {
          const t = await lookup(`${d.taluk}, Belagavi, Karnataka`);
          talukRefs.set(d.taluk, t && inBbox(t.lat, t.lng) ? t : null);
        } catch {
          talukRefs.set(d.taluk, null);
        }
        await throttle();
      }
      const town = talukRefs.get(d.taluk);
      // Half a kilometre: close enough to be the same centroid, far enough
      // that a place genuinely in the middle of its taluk town still counts.
      if (town) isTalukTown = haversineKm(found, town) < 0.5;
    }

    result[d.slug] = {
      lat: Number(found.lat.toFixed(5)),
      lng: Number(found.lng.toFixed(5)),
      source: GOOGLE_KEY ? "google" : "osm",
      confidence:
        isTalukFallback || isTalukTown || contradicted
          ? "taluk-only"
          : found.precision === "ROOFTOP" || found.precision === "GEOMETRIC_CENTER"
            ? "high"
            : "medium",
      query: usedQuery,
      placeType: found.type,
      ...(found.precision ? { precision: found.precision } : {}),
      ...(note ? { note } : {}),
    };

    const conf = result[d.slug].confidence;
    console.log(
      `  ${String(i + 1).padStart(3)}. ${d.name.padEnd(34)} ${found.lat.toFixed(4)},${found.lng.toFixed(4)}  ${conf}${note ? "  ⚑" : ""}`,
    );
  }

  // Stable key order so the committed file does not churn.
  const sorted = Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b, "en")));
  await writeFile(OUT, `${JSON.stringify(sorted, null, 2)}\n`, "utf8");

  const byConf = Object.values(sorted).reduce((acc, e) => {
    acc[e.confidence] = (acc[e.confidence] ?? 0) + 1;
    return acc;
  }, {});

  console.log(`\n${"─".repeat(64)}`);
  console.log(`Resolved ${Object.keys(sorted).length} of ${OFFICIAL_DESTINATIONS.length}`);
  for (const [k, v] of Object.entries(byConf)) console.log(`  ${k.padEnd(12)} ${v}`);

  if (flagged.length) {
    console.log(`\n⚑ ${flagged.length} flagged — distance disagrees with the department's own figure:`);
    for (const { d, note } of flagged) console.log(`  - ${d.slug}: ${note}`);
  }
  if (failures.length) {
    console.log(`\n✗ ${failures.length} not found — add these to content/coordinates.json by hand`);
    console.log(`  with "source": "manual", which this script will never overwrite:`);
    for (const d of failures) console.log(`  - ${d.slug}  (${d.name}, ${d.taluk} taluk)`);
  }
  console.log(
    `\nWrote content/coordinates.json.\n` +
      (GOOGLE_KEY
        ? "Coordinates from Google Geocoding. Under Maps Platform terms these may be\nstored for up to 30 days — re-run this script monthly to stay within that.\n"
        : "Data © OpenStreetMap contributors, ODbL — attribution required wherever shown.\n"),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
