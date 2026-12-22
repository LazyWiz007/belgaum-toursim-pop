/**
 * ⚠️ DORMANT — nothing imports this.
 *
 * `/api/chat` was removed on 2026-12-22 when Ask Belagavi stopped calling a
 * model. The assistant now answers in the browser from `lib/local-guide`,
 * which costs nothing per question; this file is the recipe for turning a
 * model back on if the project ever has revenue behind it.
 *
 * It is kept rather than deleted because rebuilding it from scratch is far
 * more work than leaving it here, and it costs nothing to keep: no route
 * imports it, so it is not in any bundle. `npm run check:corpus` still
 * guards `lib/corpus.ts`, which this depends on.
 *
 * If you restore it, read `lib/chat-transport.ts` first — the UI seam was
 * deliberately left unchanged, so the switch is one file.
 */

import { z } from "zod";
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { searchPlaces, lookupWeather } from "./google/grounding.ts";
import { travelTimes } from "./google/routes.ts";
import { GoogleUnavailable, googleConfigured } from "./google/client.ts";
import { bySlug } from "@/content/destinations";
import { mapsDirections, type LatLng } from "./geo.ts";

/**
 * The tools Ask Belagavi can reach for.
 *
 * THE COST MODEL LIVES HERE. Our own 101 destinations are already in the
 * cached system prompt and answer most questions for nothing. These tools
 * exist only for what that data genuinely cannot cover: food, weather, and
 * real traffic-aware drive times. Their descriptions say so explicitly,
 * because the model deciding "I don't need to look that up" is what keeps
 * the Google bill near zero.
 *
 * THE TOOL LIST MUST BE STATIC. The cache prefix renders as
 * tools → system → messages, so a tool list that varies between requests
 * changes the prefix and stops the ~14K-token corpus caching. Tools are
 * therefore always registered; when Google is not configured they return a
 * plain "not available" rather than disappearing.
 *
 * Attribution collected here is surfaced to the caller so it can be shown
 * with the answer, which Google's terms require.
 */

/** Attribution strings gathered during one turn. */
export type AttributionSink = { add: (lines: string[]) => void };

const unavailable = (what: string, reason?: string) =>
  `Not available: ${what}.${reason ? ` (${reason})` : ""} Tell the visitor you cannot look this up right now, and answer from the district list instead. Do not invent an answer.`;

export function buildTools(sink: AttributionSink, userLocation: LatLng | null) {
  const findPlaces = betaZodTool({
    name: "find_places_nearby",
    description:
      "Look up places Google knows about that the Department of Tourism's list does NOT contain: restaurants, cafes, sweet shops, hotels, fuel, ATMs, hospitals. " +
      "Do NOT use this for the district's tourist destinations — those are already in your reference and need no lookup. " +
      "Use it when the visitor asks where to eat, stay, or find a service.",
    inputSchema: z.object({
      query: z
        .string()
        .describe("What to find, e.g. 'restaurants', 'Belagavi kunda sweet shops', 'petrol pump'"),
      lat: z.number().optional().describe("Centre of the search. Defaults to the visitor's location."),
      lng: z.number().optional(),
      radiusMeters: z.number().int().min(500).max(50000).optional().default(15000),
    }),
    run: async ({ query, lat, lng, radiusMeters }) => {
      if (!googleConfigured()) return unavailable("place search", "not configured on this deployment");
      const near = lat !== undefined && lng !== undefined ? { lat, lng } : (userLocation ?? undefined);
      try {
        const { data, attribution } = await searchPlaces(query, { near, radiusMeters });
        sink.add(attribution);
        if (!data.text && data.places.length === 0) return `No results for "${query}" nearby.`;
        const list = data.places
          .slice(0, 6)
          .map((p) => {
            const bits = [p.name];
            if (p.rating) bits.push(`rated ${p.rating}`);
            if (p.address) bits.push(p.address);
            const link = p.mapsUri ?? (p.lat && p.lng ? mapsDirections({ lat: p.lat, lng: p.lng }) : null);
            return `- ${bits.join(" — ")}${link ? `\n  Maps: ${link}` : ""}`;
          })
          .join("\n");
        return [data.text, list].filter(Boolean).join("\n\n") +
          "\n\nWhen you use these, include each place's Maps link in your answer.";
      } catch (err) {
        const reason = err instanceof GoogleUnavailable ? err.reason : "error";
        return unavailable("place search", reason);
      }
    },
  });

  const travelTime = betaZodTool({
    name: "get_travel_time",
    description:
      "Real, traffic-aware driving time between two points. Use when building an itinerary against a time budget, or when the visitor asks how long something takes. " +
      "Prefer the slugs of destinations from your reference; give coordinates only for places not in it.",
    inputSchema: z.object({
      fromSlug: z.string().optional().describe("Destination slug to start from"),
      fromLat: z.number().optional(),
      fromLng: z.number().optional(),
      toSlugs: z
        .array(z.string())
        .min(1)
        .max(6)
        .describe("Up to 6 destination slugs to measure to. Shortlist first — each one is a billed lookup."),
    }),
    run: async ({ fromSlug, fromLat, fromLng, toSlugs }) => {
      const origin: LatLng | null =
        fromSlug
          ? (bySlug(fromSlug)?.coords ?? null)
          : fromLat !== undefined && fromLng !== undefined
            ? { lat: fromLat, lng: fromLng }
            : userLocation;

      if (!origin) return "No starting point. Ask the visitor where they are, or give a slug that has coordinates.";

      const targets = toSlugs
        .map((s) => ({ slug: s, d: bySlug(s) }))
        .filter((t) => t.d?.coords)
        .map((t) => ({ slug: t.slug, name: t.d!.name, coords: t.d!.coords! }));

      if (targets.length === 0) {
        return "None of those slugs have coordinates yet. Say the travel time is not known rather than estimating one.";
      }

      const legs = await travelTimes(origin, targets.map((t) => t.coords));
      return targets
        .map((t, i) => {
          const leg = legs[i]!;
          const how = leg.live ? "traffic-aware" : "estimated, no live traffic";
          return `- ${t.name}: about ${leg.minutes} min, ${leg.km.toFixed(0)} km (${how})\n  Maps: ${mapsDirections(t.coords)}`;
        })
        .join("\n");
    },
  });

  const weather = betaZodTool({
    name: "get_weather",
    description:
      "Current conditions and forecast for a point. Use when weather affects the advice — waterfalls in monsoon, a hill fort in the rain, an open-air site at midday.",
    inputSchema: z.object({
      lat: z.number().optional(),
      lng: z.number().optional(),
      slug: z.string().optional().describe("A destination slug, instead of coordinates"),
    }),
    run: async ({ lat, lng, slug }) => {
      if (!googleConfigured()) return unavailable("weather", "not configured on this deployment");
      const at: LatLng | null =
        slug ? (bySlug(slug)?.coords ?? null)
        : lat !== undefined && lng !== undefined ? { lat, lng }
        : userLocation;
      if (!at) return "No location for the weather lookup.";
      try {
        const { data, attribution } = await lookupWeather(at);
        sink.add(attribution);
        return data.text || "No weather data returned.";
      } catch (err) {
        const reason = err instanceof GoogleUnavailable ? err.reason : "error";
        return unavailable("weather", reason);
      }
    },
  });

  return [findPlaces, travelTime, weather];
}
