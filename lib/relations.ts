import {
  DESTINATIONS,
  byTaluk,
  allByCategory,
  type Destination,
} from "../content/destinations.ts";
import { nearest, type NearbyPlace } from "./geo.ts";

/**
 * What else we can say about a place, derived from the data we already hold.
 *
 * The department's description is one paragraph. On its own that is a thin
 * page. What makes a destination page worth opening is *relational* material
 * — what else is in this taluk, what is within driving distance, how busy it
 * is next to the rest of the district — and all of that is already implied by
 * the 111 records. None of it is new content, so none of it can be wrong in
 * the way invented content is wrong.
 *
 * ────────────────────────────────────────────────────────────────────────
 * THIS MODULE MUST NEVER BE IMPORTED BY `lib/corpus.ts`.
 *
 * The corpus sits behind `cache_control` in the system prompt. Every field
 * added to it is a permanent cache invalidation plus tokens on every single
 * request, forever. Rank and distance are *presentation* facts — the model
 * already has the visitor counts and the coordinates, and can work them out
 * when asked. Putting them in the prompt pays for them on every question
 * that never asks.
 * ────────────────────────────────────────────────────────────────────────
 */

/** How confident we are about where this place actually is. */
export type LocationState = "point" | "taluk-only" | "unknown";

/**
 * `taluk-only` means the geocoder fell through to the taluk town centre, so
 * the coordinate is a town several kilometres from the place itself. The
 * distinction drives the Maps link's wording and whether we publish `geo` in
 * the structured data — see the detail page.
 */
export function locationState(d: Destination): LocationState {
  if (d.coords === null) return "unknown";
  return d.coordsConfidence === "taluk-only" ? "taluk-only" : "point";
}

/** Destinations whose coordinate is good enough to measure from. */
function rankable(d: Destination): d is Destination & { coords: { lat: number; lng: number } } {
  return locationState(d) === "point";
}

export type VisitorRank = {
  rank: number;
  /** How many destinations have a recorded figure at all. */
  of: number;
  visitors: number;
  districtTotal: number;
};

// Computed once at module load: 88 entries, one sort.
const RANKED: string[] = DESTINATIONS.filter((d) => d.annualVisitors !== null)
  .sort((a, b) => (b.annualVisitors ?? 0) - (a.annualVisitors ?? 0))
  .map((d) => d.slug);

const DISTRICT_TOTAL = DESTINATIONS.reduce((sum, d) => sum + (d.annualVisitors ?? 0), 0);

/**
 * Where this place sits among the district's recorded visitor figures.
 *
 * Deliberately says "of the N places the department recorded figures for"
 * rather than "of 111" — 23 destinations have no figure, and implying they
 * were beaten would be a small lie.
 */
export function visitorRank(d: Destination): VisitorRank | null {
  if (d.annualVisitors === null) return null;
  const i = RANKED.indexOf(d.slug);
  if (i === -1) return null;
  return {
    rank: i + 1,
    of: RANKED.length,
    visitors: d.annualVisitors,
    districtTotal: DISTRICT_TOTAL,
  };
}

/**
 * The "about 13 km from Nippani" fact, hoisted out of the description.
 *
 * 50 of the 101 official descriptions state a distance this way. This does
 * not compute or infer anything — it lifts the department's own words to a
 * position where they can be scanned, and returns null rather than guessing
 * when the sentence is phrased some other way.
 */
const DISTANCE_PHRASE = /about\s+([\d.]+)\s*km\s+from\s+([A-Z][\w\s]*?)[,.]/;

export function distanceHint(d: Destination): string | null {
  if (!d.history) return null;
  const m = d.history.match(DISTANCE_PHRASE);
  if (!m) return null;
  return `About ${m[1]} km from ${m[2].trim()}`;
}

/** Other places in the same taluk. Unfiltered, so plaques appear. */
export function sameTaluk(d: Destination, limit = 6): Destination[] {
  if (!d.taluk) return [];
  return byTaluk(d.taluk)
    .filter((o) => o.slug !== d.slug)
    .slice(0, limit);
}

export function sameCategory(d: Destination, limit = 6): Destination[] {
  return allByCategory(d.category)
    .filter((o) => o.slug !== d.slug)
    .slice(0, limit);
}

/**
 * Places within driving distance, nearest first.
 *
 * Returns empty unless *this* place has a real point — `nearest()` already
 * excludes taluk-only destinations from the results, but measuring *from* a
 * taluk town centre is just as wrong as measuring to one.
 *
 * The asymmetry that follows is deliberate and acknowledged in the page's
 * footnote: A may list B while B's page has no Nearby section at all.
 */
export function nearbyFor(d: Destination, limit = 6): NearbyPlace[] {
  if (!rankable(d)) return [];
  return nearest(d.coords, { limit: limit + 1, maxKm: 60 })
    .filter((p) => p.destination.slug !== d.slug)
    .slice(0, limit);
}
