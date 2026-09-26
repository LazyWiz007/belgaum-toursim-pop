import {
  OFFICIAL_DESTINATIONS,
  type OfficialDestination,
} from "./destinations.generated.ts";
import COORDINATES from "./coordinates.json" with { type: "json" };
import PDF_PHOTOS from "./pdf-photos.json" with { type: "json" };

/**
 * The district, as data.
 *
 * Two layers:
 *
 *  1. `destinations.generated.ts` — all 101 places in the Department of
 *     Tourism's official list, extracted verbatim by `npm run content`.
 *     That file is the factual base and is never hand-edited.
 *  2. `CURATED` below — the editorial layer for the places the homepage
 *     actually shows: a hand-written summary, the media slug, and which of
 *     the site's four categories it belongs to.
 *
 * `DESTINATIONS` is the merge, plus `PHOTO_ONLY` for things we hold imagery
 * of that the department's list does not cover.
 *
 * Everything here becomes the assistant's knowledge base via `lib/corpus.ts`,
 * so nothing may be invented. An entry with `sourced: false` carries an
 * explicit instruction into the corpus telling the model not to state
 * timings, fees or history for it.
 */

export type Category = "nature" | "historic" | "temples" | "food";

export type Destination = {
  slug: string;
  name: string;
  taluk: string | null;
  category: Category;
  /** The department's own classification, e.g. "Heritage / Religious". */
  officialCategory: string | null;
  /** One or two lines, shown under the name. */
  summary: string;
  /** The department's description, verbatim. Read by the corpus. */
  history: string | null;
  /** Recorded visitors Jan–Dec 2024. */
  annualVisitors: number | null;
  /** The visitor cell as printed, when it says more than the number does. */
  visitorNote: string | null;
  /** Media slug in content/media.generated.ts. Null when we hold no still —
   *  the assistant should still know the place, it just can't be carouselled. */
  media: string | null;
  /**
   * The department's own photograph, lifted from the official PDF's
   * `ಛಾಯಾಚಿತ್ರ (Photographs)` column by `npm run photos`.
   *
   * Kept separate from `media` on purpose. These are 225–735px thumbnails:
   * fine on a card, far too small for a full-bleed hero. Anything that fills
   * the width of the screen must read `media` and fall back to the plaque,
   * never reach for this. Use `cardImage()` where a card is what's wanted.
   */
  officialPhoto: string | null;
  /** True when the department's list covers it. */
  sourced: boolean;
  /** Set when something still needs checking with the department. */
  todo?: string;
  /**
   * From `npm run geocode`. Null when geocoding failed, or when the only
   * match was the taluk town centre — see `coordsConfidence`.
   */
  coords: { lat: number; lng: number } | null;
  /**
   * How much to trust `coords`.
   *
   * `taluk-only` means the geocoder fell through to the taluk town and the
   * point is NOT this place. Those are excluded from distance ranking: a
   * "nearest" list built on town centres would confidently send someone to
   * the wrong village.
   */
  coordsConfidence: "high" | "medium" | "taluk-only" | null;
};

/**
 * Editorial overlay, keyed by the OFFICIAL slug from the generated file.
 * Only for places the homepage features — everything else inherits the
 * department's own wording.
 *
 * Every field is optional, and that matters: `category` and `summary` are
 * rendered into the assistant's corpus, `media` is not. So an entry that
 * supplies only `media` gives a destination its photograph at **zero**
 * prompt-cache cost, while overriding the other two invalidates the cached
 * prefix for every visitor. Curating new photography should be free; only
 * rewriting the department's words should have a price.
 */
const CURATED: Record<
  string,
  { category?: Category; media?: string | null; summary?: string }
> = {
  // Photograph only. The department's own classification and first sentence
  // are good, so they stand — and the corpus does not change.
  "st-marys-church": { media: "st-marys-church" },
  "kittur-fort": {
    category: "historic",
    media: "kittur-fort",
    summary:
      "Where Rani Chennamma raised one of India's earliest revolts against British rule.",
  },
  "saundatti-fort": {
    category: "historic",
    media: "savadatti-fort",
    summary:
      "Four bastions ringing a hilltop temple, raised by the Sirasangi Desai in 1751.",
  },
  "rajahamsagad-fort": {
    category: "historic",
    media: "yellur-fort",
    summary:
      "Also known as Yellur Gadh. Held in turn by the Yadavas, Hoysalas, Bahmani Sultans, Adil Shahis and Marathas.",
  },
  "sangolli-rayanna-rock-garden": {
    category: "historic",
    media: "sangolli",
    summary:
      "A Shaurya Bhoomi of 64 carved scenes at the birthplace of Rani Chennamma's right-hand man.",
  },
  mudakavi: {
    category: "historic",
    media: "mudalkavi",
    summary: "A great circular bastion still standing over the river.",
  },
  halasi: {
    category: "historic",
    media: "halasi",
    summary: "A capital of the Kadambas around 500 AD, and again under the Goa Kadambas.",
  },
  "kamal-basadi": {
    category: "temples",
    media: "kamal-basti",
    summary: "Lotus petals carved across the ceiling give this 1204 AD basadi its name.",
  },
  degaonvi: {
    category: "temples",
    media: "degaon",
    summary: "Twelfth-century Kadamba work, built in 1174 AD by Queen Kamaladevi.",
  },
  chinchali: {
    category: "temples",
    media: "chinchli",
    summary:
      "Sri Mayakka Devi Kshetra — an active Shakti Peetha, and the district's second-busiest site.",
  },
  // Hero footage, no still — so no media slug, but the copy is ours.
  kothali: {
    category: "temples",
    media: null,
    summary:
      "A Jain tirtha at the birthplace of Deshabhushan Maharaj, with a 21-foot Shantinath in marble.",
  },
  "sri-sogal-kshetra": {
    category: "nature",
    media: "sogal",
    summary:
      "A waterfall of some sixty feet, and a Someshwar temple said to date to the Chola period.",
  },
  "shabari-kolla": {
    category: "nature",
    media: "shabari-valley",
    summary: "Sheer rock closing around the place where, it is said, Shabari waited for Rama.",
  },
};

/**
 * Places we hold photography or footage of that the department's 2024 list
 * does not cover — plus the food and craft entries, which are themes rather
 * than listed destinations.
 *
 * `sourced: false`, so the corpus tells the assistant not to state facts
 * about them beyond the summary.
 */
const PHOTO_ONLY: Destination[] = [
  {
    slug: "district-museum",
    name: "District Museum",
    taluk: "Belagavi",
    category: "historic",
    officialCategory: null,
    summary: "The district's collection, gathered under one roof.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: "museum",
    officialPhoto: null,
    sourced: false,
    todo:
      "Not the Post Office Museum, which the department does list — this is a different institution. Confirm its official name, timings and entry fee.",
  },
  {
    slug: "raamtheerth",
    name: "Ramateertha",
    taluk: null,
    category: "temples",
    officialCategory: null,
    summary: "White shikharas above a stepped tank, still in daily use.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: "raamtheerth",
    officialPhoto: null,
    sourced: false,
    todo:
      "The department's list names a Ramateertha at Athani and another 1.9 km from Halasi, and states there are FIVE in the district. Confirm which one this photography shows before attaching any history.",
  },
  {
    slug: "sri-kshetra",
    name: "Sri Kshetra",
    taluk: null,
    category: "temples",
    officialCategory: null,
    summary: "A pilgrimage ground in the district, filmed from the air at first light.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: null,
    officialPhoto: null,
    sourced: false,
    todo:
      "The footage is labelled only 'SRI KSHETRA', which prefixes many pilgrimage sites. Confirm which one, or replace the hero slide.",
  },
  {
    slug: "western-ghats",
    name: "The Western Ghats",
    taluk: "Khanapur",
    category: "nature",
    officialCategory: null,
    summary: "The range along the district's western edge, and the wettest country in it.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: null,
    officialPhoto: null,
    sourced: false,
    todo:
      "Not a single entry in the department's list. The listed sites within it — Chorla, Parwad, Nagaragali, Krishnapur, Vajrapoha and Suralu waterfalls, all Khanapur taluk — are, and should be what this links to once /explore exists.",
  },
  {
    slug: "durga-doud",
    name: "Durga Doud",
    taluk: null,
    category: "nature",
    officialCategory: null,
    summary: "Open country on the district's western edge.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: "durga-doud",
    officialPhoto: null,
    sourced: false,
    todo: "No entry in the department's 2024 list. Confirm name and location.",
  },
  {
    slug: "countryside",
    name: "The Countryside",
    taluk: null,
    category: "nature",
    officialCategory: null,
    summary: "Sugarcane and black soil, worked the same way for generations.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: "farming",
    officialPhoto: null,
    sourced: false,
  },
  {
    slug: "kunda",
    name: "Belagavi Kunda",
    taluk: "Belagavi",
    category: "food",
    officialCategory: null,
    summary:
      "Milk cooked down for hours until it caramelises. The thing the city is known for.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: "kunda",
    officialPhoto: null,
    sourced: false,
  },
  {
    slug: "food-plate",
    name: "On the Plate",
    taluk: null,
    category: "food",
    officialCategory: null,
    summary:
      "Misal, bhel and alepak — a border district's cooking, Maharashtrian at the edges.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: "food-plate",
    officialPhoto: null,
    sourced: false,
  },
  {
    slug: "handicrafts",
    name: "Handicraft",
    taluk: null,
    category: "food",
    officialCategory: null,
    summary: "Fibre dyed and coiled into bowls, still made by hand.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: "handicrafts",
    officialPhoto: null,
    sourced: false,
  },
  {
    slug: "tradition",
    name: "Janapada",
    taluk: null,
    category: "food",
    officialCategory: null,
    summary: "The district's folk performance, kept alive through its festivals.",
    history: null,
    annualVisitors: null,
    visitorNote: null,
    coords: null,
    coordsConfidence: null,
    media: "tradition",
    officialPhoto: null,
    sourced: false,
  },
];

/**
 * Which of the site's four categories an official entry belongs to, when no
 * editorial overlay says otherwise.
 *
 * Order matters: "Historical / Religious" is a fort with a temple in it, so
 * nature and history are tested before religion.
 */
function inferCategory(official: string | null): Category {
  const c = (official ?? "").toLowerCase();
  if (/nature|ecotourism|eco-tourism|adventure/.test(c)) return "nature";
  if (/historical/.test(c)) return "historic";
  if (/religious|heritage/.test(c)) return "temples";
  return "historic";
}

/**
 * Strip the PDF's private-use characters out of a classification label.
 *
 * One row — `post-office-museum-the-iconic-postman-circle-statue` — comes out
 * of the extractor as `"Heritage   "`: three U+F0B7 bullets
 * from the Symbol font's private-use area, which `pdftotext` passes through
 * verbatim. Left alone they render as three tofu boxes and split "Heritage"
 * off into a phantom facet.
 *
 * `String.trim()` does NOT remove them — they are printable characters, not
 * whitespace. Verified against the data. So the strip has to be explicit.
 *
 * Applied in `fromOfficial()` so the cleaned value is what everything reads:
 * website, assistant corpus and MCP server all get the fix at once. The
 * generated file is left alone because it is generated —
 * `scripts/extract-destinations.mjs` should learn the same strip so the next
 * `npm run content` does not reintroduce it.
 */
export function cleanOfficialCategory(raw: string | null): string | null {
  if (raw === null) return null;
  const cleaned = raw.replace(/[-]/gu, " ").replace(/\s+/g, " ").trim();
  return cleaned.length > 0 ? cleaned : null;
}

/** The department's first sentence, when we have not written our own line. */
function firstSentence(text: string): string {
  const m = text.match(/^.*?[.?!](?=\s|$)/);
  const s = (m ? m[0] : text).trim();
  return s.length > 180 ? `${s.slice(0, 177).trimEnd()}…` : s;
}

const OFFICIAL_PHOTO_SLUGS = new Set(Object.keys(PDF_PHOTOS));

type CoordEntry = { lat: number; lng: number; confidence?: string };
const COORDS = COORDINATES as Record<string, CoordEntry>;

function coordsFor(slug: string): Pick<Destination, "coords" | "coordsConfidence"> {
  const c = COORDS[slug];
  if (!c) return { coords: null, coordsConfidence: null };
  const confidence = (c.confidence ?? "medium") as NonNullable<Destination["coordsConfidence"]>;
  return { coords: { lat: c.lat, lng: c.lng }, coordsConfidence: confidence };
}

function fromOfficial(o: OfficialDestination): Destination {
  const curated = CURATED[o.slug];
  return {
    ...coordsFor(o.slug),
    slug: o.slug,
    name: o.name,
    taluk: o.taluk,
    category: curated?.category ?? inferCategory(o.officialCategory),
    officialCategory: cleanOfficialCategory(o.officialCategory),
    summary: curated?.summary ?? firstSentence(o.description),
    history: o.description,
    annualVisitors: o.visitorCount,
    visitorNote:
      o.visitorCountRaw && /[a-z]/i.test(o.visitorCountRaw) ? o.visitorCountRaw : null,
    media: curated?.media ?? null,
    officialPhoto: OFFICIAL_PHOTO_SLUGS.has(o.slug) ? `official-${o.slug}` : null,
    sourced: true,
  };
}

export const DESTINATIONS: Destination[] = [
  ...OFFICIAL_DESTINATIONS.map(fromOfficial),
  ...PHOTO_ONLY,
].sort((a, b) => a.slug.localeCompare(b.slug, "en"));

/**
 * The four browse categories.
 *
 * `label` here is **not** what the site renders — every display site reads
 * `categories.<id>` from `messages/en.json` instead. It stays because
 * `lib/corpus.ts` puts these labels in the assistant's system prompt, and the
 * corpus is built by a plain Node script (`npm run check:corpus`) that cannot
 * call next-intl. Its bytes are pinned by a golden hash so the Anthropic
 * prompt cache stays warm, so this list must not start depending on the
 * catalogue.
 *
 * The two can therefore drift, which is why `npm run check:i18n` asserts they
 * are identical. `id` is also the public MCP tool's enum — never rename one.
 */
export const CATEGORIES: { id: Category; label: string; numeral: string }[] = [
  { id: "nature", label: "Nature", numeral: "01" },
  { id: "historic", label: "Historic Places", numeral: "02" },
  // `id` stays "temples". It is the value in `?category=temples`, in the
  // grid's `data-category`, and in every filter link anyone has shared —
  // renaming it to match the label would break those for nothing. The label
  // is what a visitor reads; the id is a key.
  { id: "temples", label: "Religious Places", numeral: "03" },
  { id: "food", label: "Food & Flavours", numeral: "04" },
];

/** A destination that has photography, and so can appear in a carousel. */
export type PicturedDestination = Destination & { media: string };

/**
 * Only entries with photography — for carousels, which cannot render a place
 * they have no picture of.
 *
 * Named `pictured…` deliberately. This drops 91 of 111 destinations, and a
 * function called plain `byCategory` sitting next to `allByCategory` is a
 * footgun: the filtered one looks like the default and silently hides most of
 * the district.
 *
 * Do not widen the return type. `ExperienceCard` and `QuickView` are typed on
 * `PicturedDestination` and pass `d.media` straight into `<Frame slug=…>`;
 * loosening it renders invisible holes instead of failing the build.
 */
export function picturedByCategory(category: Category): PicturedDestination[] {
  return DESTINATIONS.filter(
    (d): d is PicturedDestination => d.category === category && d.media !== null,
  );
}

/** Every destination in a category, photographed or not. For /explore. */
export function allByCategory(category: Category): Destination[] {
  return DESTINATIONS.filter((d) => d.category === category);
}

/** Every destination in a taluk, photographed or not. */
export function byTaluk(taluk: string): Destination[] {
  return DESTINATIONS.filter((d) => d.taluk === taluk);
}

/** The destinations we hold our own high-resolution photography of. */
export function withPhotography(): PicturedDestination[] {
  return DESTINATIONS.filter((d): d is PicturedDestination => d.media !== null);
}

/**
 * Taluk name ↔ URL segment.
 *
 * All 13 taluks are single words today, so this is `toLowerCase()` — but the
 * round-trip lives in one place so a two-word taluk only has to be handled
 * once.
 */
export function talukSlug(taluk: string): string {
  return taluk.toLowerCase().replace(/\s+/g, "-");
}

export function talukFromSlug(slug: string): string | undefined {
  return taluks().find((t) => talukSlug(t.taluk) === slug)?.taluk;
}

/**
 * The image to use on a card: our own photography when we have it, the
 * department's thumbnail otherwise, and null when there is neither — which
 * is the plaque's cue.
 *
 * Deliberately NOT used by anything full-bleed. See `officialPhoto`.
 */
export function cardImage(d: Destination): string | null {
  return d.media ?? d.officialPhoto;
}

export function bySlug(slug: string): Destination | undefined {
  return DESTINATIONS.find((d) => d.slug === slug);
}

/** Every taluk the department lists, with how many places it holds. */
export function taluks(): { taluk: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const d of DESTINATIONS) {
    if (!d.taluk) continue;
    counts.set(d.taluk, (counts.get(d.taluk) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([taluk, count]) => ({ taluk, count }))
    .sort((a, b) => a.taluk.localeCompare(b.taluk, "en"));
}
