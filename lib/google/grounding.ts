import {
  GOOGLE_KEY,
  GoogleUnavailable,
  googleFetch,
  withinDailyBudget,
  type Attributed,
} from "./client.ts";
import { DISTRICT_CENTRE } from "../geo.ts";

/** Google's own ceiling for a location-bias circle. */
const MAX_BIAS_RADIUS_M = 50_000;

/**
 * Maps Grounding Lite — Google's service for grounding an LLM with Maps data.
 *
 * We call it over its MCP endpoint (`mapstools.googleapis.com/mcp`) with
 * plain JSON-RPC rather than an MCP client library: we make two tool calls,
 * statelessly, and a full client would be more moving parts than the job
 * needs.
 *
 * This is the only path to restaurants and weather. The Department of
 * Tourism's list has neither, and the assistant is forbidden from inventing
 * them — so when this is unavailable the honest answer is "I can't look that
 * up", not a guess.
 *
 * ATTRIBUTION IS NOT OPTIONAL. Google's terms require the attribution it
 * returns to be shown with any grounded output, and each place to carry its
 * Google Maps link. `Attributed<T>` carries that through to the response.
 */

const MCP_ENDPOINT = "https://mapstools.googleapis.com/mcp";

export type GroundedPlace = {
  name: string;
  address?: string;
  summary?: string;
  placeId?: string;
  mapsUri?: string;
  rating?: number;
  lat?: number;
  lng?: number;
};

let nextId = 1;

/**
 * One JSON-RPC tools/call against Grounding Lite.
 *
 * The key goes in `X-Goog-Api-Key`, ONCE.
 *
 * This previously sent `X-Goog-Api-Key` and `x-goog-api-key`, on the theory
 * that Google's MCP reference does not state the header and one spelling
 * would simply be ignored. That was wrong: HTTP header names are
 * case-insensitive, so those are not two conventions — they are the same
 * header twice, and fetch joins duplicates into `key, key`. Google then
 * rejects the whole request with 400 "API key not valid", which surfaced as
 * the assistant saying it could not run a place search while a hand-rolled
 * curl with a single header worked perfectly.
 */
async function callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
  const res = await googleFetch(MCP_ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "X-Goog-Api-Key": GOOGLE_KEY!,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: nextId++,
      method: "tools/call",
      params: { name, arguments: args },
    }),
  });

  if (!res.ok) {
    throw new GoogleUnavailable(`Grounding Lite ${res.status}`, res.status === 429 ? "quota" : "error");
  }

  const text = await res.text();
  // The endpoint answers as SSE; the payload is the last `data:` line.
  const payload = text
    .split("\n")
    .filter((l) => l.startsWith("data: "))
    .map((l) => l.slice(6))
    .pop();

  let parsed: unknown;
  try {
    parsed = JSON.parse(payload ?? text);
  } catch {
    throw new GoogleUnavailable("Grounding Lite returned unparseable output", "error");
  }

  const envelope = parsed as { result?: unknown; error?: { message?: string } };
  if (envelope.error) {
    throw new GoogleUnavailable(envelope.error.message ?? "Grounding Lite error", "error");
  }
  return envelope.result;
}

/**
 * Google's terms require its attribution to be visible in the same
 * interaction as the content, so this is a compliance function, not a
 * nicety.
 *
 * A baseline line is always returned when Google answered at all. The
 * earlier version only collected string values, and Grounding Lite returns
 * attribution as an **object** per place —
 * `{ title: "… - Google Maps", url: "…" }` — so it silently collected
 * nothing and replies went out with no attribution whatsoever.
 *
 * The per-place titles are deliberately not listed: there is one per result,
 * they are just the place name again, and the model already renders each
 * place's Maps link inline. One clear line of provenance is more useful to a
 * reader than five redundant ones.
 */
const GOOGLE_ATTRIBUTION = "Place information from Google Maps";

function collectAttribution(result: unknown): string[] {
  const found = new Set<string>([GOOGLE_ATTRIBUTION]);
  const walk = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (k.toLowerCase().includes("attribution")) {
        if (typeof v === "string") found.add(v);
        else if (Array.isArray(v)) {
          v.filter((x) => typeof x === "string").forEach((x) => found.add(x as string));
        }
        // Object form ({title, url}) is covered by the baseline line above.
      }
      walk(v);
    }
  };
  walk(result);
  return [...found];
}

/** The human-readable half of an MCP tool result. */
function textOf(result: unknown): string {
  const r = result as { content?: { type?: string; text?: string }[] };
  return (r?.content ?? [])
    .filter((c) => c.type === "text" && typeof c.text === "string")
    .map((c) => c.text as string)
    .join("\n")
    .trim();
}

/**
 * Find places Google knows about and we do not — restaurants, hotels, fuel.
 *
 * `locationBias` keeps results local; without it "restaurants" returns
 * somewhere in California.
 */
export async function searchPlaces(
  textQuery: string,
  opts: { near?: { lat: number; lng: number }; radiusMeters?: number } = {},
): Promise<Attributed<{ text: string; places: GroundedPlace[] }>> {
  if (!withinDailyBudget("search_places")) {
    throw new GoogleUnavailable("Daily place-lookup budget spent", "budget");
  }

  const args: Record<string, unknown> = { text_query: textQuery, region_code: "IN", language_code: "en" };

  /**
   * ALWAYS bias. Unbiased, Google answers from wherever it likes — a search
   * for restaurants near Kittur Fort came back in Whitefield, Bengaluru,
   * 500 km away. Every question this site takes is about one district.
   *
   * Two details, both from the tool's own JSON schema rather than guessed:
   * the field is `radiusMeters`, not `radius` (the earlier spelling made
   * Google reject the whole call with 400, which never showed up because no
   * caller had passed a location yet), and it must be **under 50,000 m**.
   *
   * So the district fallback sends the centre with NO radius. The schema
   * says an absent radius biases toward the centre point without bounding
   * the search, which is what we want across a district ~110 km wide — and
   * any radius covering it would be over the limit anyway.
   */
  const centre = opts.near ?? DISTRICT_CENTRE;
  const circle: Record<string, unknown> = {
    center: { latitude: centre.lat, longitude: centre.lng },
  };
  if (opts.near) {
    circle.radiusMeters = Math.min(opts.radiusMeters ?? 15_000, MAX_BIAS_RADIUS_M);
  }
  args.location_bias = { circle };

  const result = await callTool("search_places", args);
  const structured = (result as { structuredContent?: { places?: GroundedPlace[] } })?.structuredContent;

  return {
    data: { text: textOf(result), places: structured?.places ?? [] },
    attribution: collectAttribution(result),
  };
}

/** Current conditions and forecast — "is it worth driving to the falls today". */
export async function lookupWeather(
  at: { lat: number; lng: number },
): Promise<Attributed<{ text: string }>> {
  if (!withinDailyBudget("lookup_weather", 300)) {
    throw new GoogleUnavailable("Daily weather budget spent", "budget");
  }
  const result = await callTool("lookup_weather", {
    location: { lat_lng: { latitude: at.lat, longitude: at.lng } },
    units_system: "METRIC",
  });
  return { data: { text: textOf(result) }, attribution: collectAttribution(result) };
}
