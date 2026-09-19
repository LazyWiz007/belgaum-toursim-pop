import { GOOGLE_KEY, GoogleUnavailable, googleFetch, withinDailyBudget } from "./client.ts";
import { estimateDriveMinutes, haversineKm, type LatLng } from "../geo.ts";

/**
 * Routes API — real, traffic-aware drive times.
 *
 * Grounding Lite's own compute_routes returns distance and duration but
 * explicitly excludes real-time traffic, which is the part that matters for
 * "I have five hours". So traffic-aware routing comes from the Routes API
 * directly.
 *
 * $5 per 1,000 after 10,000 free per month — cheap enough to use freely, and
 * far more useful than our straight-line estimate. When it is unavailable the
 * caller falls back to that estimate rather than failing.
 */

const ENDPOINT = "https://routes.googleapis.com/directions/v2:computeRoutes";

export type TravelLeg = {
  minutes: number;
  km: number;
  /** True when this came from Google; false when it is our own estimate. */
  live: boolean;
};

/**
 * One origin, many destinations — a shape that suits itinerary building.
 *
 * Routes API bills per route, so callers should shortlist locally with
 * `nearest()` first and only ask about the handful that could plausibly fit.
 */
export async function travelTimes(
  origin: LatLng,
  destinations: LatLng[],
): Promise<TravelLeg[]> {
  const fallback = () =>
    destinations.map((d) => {
      const km = haversineKm(origin, d);
      return { minutes: estimateDriveMinutes(km), km: km * 1.3, live: false };
    });

  if (!GOOGLE_KEY) return fallback();
  if (!withinDailyBudget("routes", 2000)) return fallback();

  try {
    const legs = await Promise.all(
      destinations.map(async (dest) => {
        const res = await googleFetch(ENDPOINT, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "X-Goog-Api-Key": GOOGLE_KEY!,
            // Only the two fields we use. The field mask drives which SKU is
            // billed, so asking for less genuinely costs less.
            "X-Goog-FieldMask": "routes.duration,routes.distanceMeters",
          },
          body: JSON.stringify({
            origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
            destination: { location: { latLng: { latitude: dest.lat, longitude: dest.lng } } },
            travelMode: "DRIVE",
            routingPreference: "TRAFFIC_AWARE",
            languageCode: "en-IN",
            units: "METRIC",
          }),
        });

        if (!res.ok) throw new GoogleUnavailable(`Routes ${res.status}`, "error");
        const json = (await res.json()) as {
          routes?: { duration?: string; distanceMeters?: number }[];
        };
        const route = json.routes?.[0];
        if (!route?.duration) throw new GoogleUnavailable("Routes returned no route", "error");

        // Duration comes back as protobuf seconds, e.g. "2280s".
        const seconds = Number(String(route.duration).replace(/s$/, ""));
        return {
          minutes: Math.max(5, Math.round(seconds / 60 / 5) * 5),
          km: (route.distanceMeters ?? 0) / 1000,
          live: true,
        };
      }),
    );
    return legs;
  } catch {
    // Any failure degrades to the estimate. A slower, approximate answer
    // beats an error on a tourism site.
    return fallback();
  }
}
