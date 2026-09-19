import { DESTINATIONS, type Destination } from "../content/destinations.ts";

/**
 * Distance, travel-time estimates and Google Maps links.
 *
 * No API and no key. Google's universal Maps URLs open the native app on iOS
 * and Android and fall back to the browser elsewhere, so a tappable link on a
 * phone costs nothing.
 *
 * Travel times here are ESTIMATES, not measurements. There is no routing API
 * behind them. Everything that surfaces one must say so — the system prompt
 * requires the assistant to phrase them as "roughly", and the numbers are
 * rounded to five minutes so they never look surveyed.
 */

export type LatLng = { lat: number; lng: number };

/**
 * How much longer a road is than the straight line between two points.
 * 1.3 is a common figure for regional road networks; Belagavi's taluks are
 * connected by state highways with a fair amount of winding in the west.
 */
const ROAD_FACTOR = 1.3;

/**
 * Average speed in km/h, door to door, on district roads — including towns,
 * level crossings and the last unsurfaced kilometre to a hill fort.
 * Deliberately conservative: an itinerary that overruns is worse than one
 * that leaves slack.
 */
const AVERAGE_SPEED_KMH = 35;

/** Belagavi district's rough envelope — the same box the geocoder validates against. */
const DISTRICT_BBOX = { minLat: 15.2, maxLat: 17.0, minLng: 74.0, maxLng: 75.5 };

/**
 * The middle of the district, and a radius that covers it.
 *
 * Used to bias place searches when the visitor has not shared a location.
 * Without a bias Google answers from somewhere else entirely — a search for
 * restaurants "near Kittur Fort" came back in Whitefield, Bengaluru. Every
 * question this site takes is about one district, so its centre is a far
 * better default than Google's.
 */
export const DISTRICT_CENTRE = {
  lat: (DISTRICT_BBOX.minLat + DISTRICT_BBOX.maxLat) / 2,
  lng: (DISTRICT_BBOX.minLng + DISTRICT_BBOX.maxLng) / 2,
};


export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Road distance, estimated from the straight line. */
export function estimateRoadKm(straightKm: number): number {
  return straightKm * ROAD_FACTOR;
}

/**
 * Estimated one-way drive time in minutes, rounded to 5 so the number never
 * implies precision it does not have.
 */
export function estimateDriveMinutes(straightKm: number): number {
  const minutes = (estimateRoadKm(straightKm) / AVERAGE_SPEED_KMH) * 60;
  return Math.max(5, Math.round(minutes / 5) * 5);
}

export function isInDistrict(p: LatLng): boolean {
  return (
    p.lat >= DISTRICT_BBOX.minLat &&
    p.lat <= DISTRICT_BBOX.maxLat &&
    p.lng >= DISTRICT_BBOX.minLng &&
    p.lng <= DISTRICT_BBOX.maxLng
  );
}

export type NearbyPlace = {
  destination: Destination & { coords: LatLng };
  straightKm: number;
  roadKm: number;
  driveMinutes: number;
  mapsUrl: string;
};

/** Destinations with coordinates, nearest first. */
export function nearest(
  from: LatLng,
  { limit = 12, maxKm = 80 }: { limit?: number; maxKm?: number } = {},
): NearbyPlace[] {
  return DESTINATIONS.filter(
    // `taluk-only` means the geocoder fell through to the taluk town centre,
    // so the point is not this place. Ranking on those would confidently
    // send someone to the wrong village — exclude them entirely.
    (d): d is Destination & { coords: LatLng } =>
      d.coords !== null && d.coordsConfidence !== "taluk-only",
  )
    .map((d) => {
      const straightKm = haversineKm(from, d.coords);
      return {
        destination: d,
        straightKm,
        roadKm: estimateRoadKm(straightKm),
        driveMinutes: estimateDriveMinutes(straightKm),
        mapsUrl: mapsDirections(d.coords),
      };
    })
    .filter((p) => p.straightKm <= maxKm)
    .sort((a, b) => a.straightKm - b.straightKm)
    .slice(0, limit);
}

// ── Google Maps universal URLs ────────────────────────────────────────────
// https://developers.google.com/maps/documentation/urls/get-started
// These need no API key and no billing account. On a phone they hand off to
// the installed Maps app; on desktop they open the web map.

/**
 * Turn-by-turn directions to a point.
 *
 * Navigates by coordinates rather than by name, so a name we transcribed
 * wrongly cannot send anyone to the wrong village.
 */
export function mapsDirections(to: LatLng): string {
  const params = new URLSearchParams({
    api: "1",
    destination: `${to.lat},${to.lng}`,
  });
  return `https://www.google.com/maps/dir/?${params}`;
}

/** Drop a pin on a point. */
export function mapsPin(at: LatLng): string {
  return `https://www.google.com/maps/search/?api=1&query=${at.lat},${at.lng}`;
}

/**
 * A live search — used for food, where we hold no vetted venues and must not
 * invent any. Anchoring on coordinates keeps the results local.
 */
export function mapsSearch(query: string, near?: LatLng): string {
  const q = near ? `${query} near ${near.lat},${near.lng}` : `${query}, Belagavi, Karnataka`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/** The constants, for anywhere that needs to explain the estimate. */
export const TRAVEL_ASSUMPTIONS = { ROAD_FACTOR, AVERAGE_SPEED_KMH } as const;
