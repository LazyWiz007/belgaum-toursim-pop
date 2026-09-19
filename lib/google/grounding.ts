import {
  GOOGLE_KEY,
  GoogleUnavailable,
  googleFetch,
  withinDailyBudget,
  type Attributed,
} from "./client.ts";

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
 * The API key header is not stated on Google's MCP reference page, so we send
 * both of Google's conventional forms. Harmless if one is ignored; saves a
 * failed launch if the docs and the service disagree.
 */
async function callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
  const res = await googleFetch(MCP_ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "X-Goog-Api-Key": GOOGLE_KEY!,
      "x-goog-api-key": GOOGLE_KEY!,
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

/** Pull whatever attribution strings the response carries, wherever they sit. */
function collectAttribution(result: unknown): string[] {
  const found = new Set<string>();
  const walk = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (k.toLowerCase().includes("attribution")) {
        if (typeof v === "string") found.add(v);
        else if (Array.isArray(v)) v.filter((x) => typeof x === "string").forEach((x) => found.add(x as string));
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
  if (opts.near) {
    args.location_bias = {
      circle: {
        center: { latitude: opts.near.lat, longitude: opts.near.lng },
        radius: opts.radiusMeters ?? 15000,
      },
    };
  }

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
