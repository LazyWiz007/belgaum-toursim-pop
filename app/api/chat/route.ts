import Anthropic from "@anthropic-ai/sdk";
import { systemBlocks, locationBlock } from "@/lib/system-prompt";
import { check, clientKey, RATE_LIMIT } from "@/lib/rate-limit";
import { buildTools } from "@/lib/tools";
import { isInDistrict, nearest, type LatLng } from "@/lib/geo";

/**
 * Ask Belagavi's backend.
 *
 * Calls Anthropic directly — no provider abstraction, which would cost direct
 * access to prompt caching. Caching is the cost model: the ~14K-token
 * district corpus is written once and read back on every later request.
 *
 * Runs a tool loop so the model can reach Google mid-answer for the things
 * our own data cannot cover (food, weather, live drive times) — and, more
 * importantly, can decide NOT to, which is what keeps that bill near zero.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** A tool loop can take a few turns; a streaming answer should not be cut off. */
export const maxDuration = 60;

const MODEL = process.env.BELAGAVI_CHAT_MODEL ?? "claude-opus-5";
const MAX_TOKENS = 1536;
const MAX_CHARS_PER_MESSAGE = 2_000;
const MAX_MESSAGES = 20;
/** Stops a pathological loop from billing Google repeatedly on one question. */
const MAX_TOOL_TURNS = 5;

type Incoming = { role: "user" | "assistant"; content: string };

function bad(message: string, status: number, extra?: HeadersInit) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "content-type": "application/json", ...extra },
  });
}

/** Round-trips a client-supplied location, rejecting anything malformed. */
function readLocation(raw: unknown): LatLng | null {
  if (!raw || typeof raw !== "object") return null;
  const { lat, lng } = raw as { lat?: unknown; lng?: unknown };
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

export async function POST(req: Request) {
  // First, before the key check and before parsing: it is the cheapest thing
  // in the handler, and an unconfigured deployment should still be protected.
  const limit = check(clientKey(req));
  if (!limit.ok) {
    return bad(`Too many questions in a short time. Try again in ${limit.retryAfter}s.`, 429, {
      "retry-after": String(limit.retryAfter),
      "x-ratelimit-limit": String(RATE_LIMIT.LIMIT),
      "x-ratelimit-remaining": "0",
    });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return bad("Assistant is not configured on this deployment.", 503);

  let messages: Incoming[];
  let location: LatLng | null = null;
  try {
    const body = (await req.json()) as { messages?: unknown; location?: unknown };
    if (!Array.isArray(body.messages)) throw new Error("messages must be an array");
    location = readLocation(body.location);
    messages = body.messages
      .filter(
        (m): m is Incoming =>
          !!m &&
          typeof m === "object" &&
          ((m as Incoming).role === "user" || (m as Incoming).role === "assistant") &&
          typeof (m as Incoming).content === "string",
      )
      .slice(-MAX_MESSAGES)
      .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS_PER_MESSAGE) }))
      .filter((m) => m.content.trim().length > 0);
  } catch {
    return bad("Malformed request body.", 400);
  }

  while (messages.length && messages[messages.length - 1]!.role === "assistant") messages.pop();
  if (messages.length === 0) return bad("No message to answer.", 400);

  const client = new Anthropic({ apiKey });

  // Attribution Google returns during this turn. Terms require it to be shown
  // with the content, so it is appended once the answer finishes.
  const attribution = new Set<string>();
  const sink = { add: (lines: string[]) => lines.forEach((l) => attribution.add(l)) };

  const nearby = location ? nearest(location, { limit: 12 }) : [];
  const system = [
    ...systemBlocks(),
    // AFTER the cached corpus block, never before: caching is a prefix match,
    // so a volatile block ahead of it would stop the corpus caching entirely
    // and every question would pay full price for 14K tokens.
    ...(location ? [locationBlock(location, nearby, isInDistrict(location))] : []),
  ];

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (s: string) => controller.enqueue(encoder.encode(s));
      try {
        const runner = client.beta.messages.toolRunner({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          system,
          messages,
          tools: buildTools(sink, location),
          max_iterations: MAX_TOOL_TURNS,
          stream: true,
        });

        let googleCalls = 0;
        let wroteTextThisTurn = false;
        let wroteAnyText = false;
        for await (const messageStream of runner) {
          // Each tool turn is a separate message. Without a break between
          // them the model's pre-tool line runs straight into the answer —
          // "…before laying out the day.Five hours from where you are".
          if (wroteAnyText) {
            send("\n\n");
            wroteAnyText = false;
          }
          wroteTextThisTurn = false;

          for await (const event of messageStream) {
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              send(event.delta.text);
              wroteTextThisTurn = true;
            }
            if (event.type === "content_block_start" && event.content_block.type === "tool_use") {
              googleCalls += 1;
            }
          }
          if (wroteTextThisTurn) wroteAnyText = true;
        }

        // `done()` waits for the iterator we just consumed; `runUntilDone()`
        // would try to consume it again.
        const final = await runner.done();

        // Google's terms: attribution must be visible with the grounded
        // output, in the same interaction.
        if (attribution.size > 0) {
          send(`\n\n—\n${[...attribution].join(" · ")}`);
        }

        const u = final.usage;
        // cache_read at zero on a follow-up means the corpus is no longer
        // caching and every question is paying full price. toolCalls at zero
        // for an ordinary question is the cost model working.
        console.log(
          `[ask-belagavi] model=${MODEL} in=${u.input_tokens} out=${u.output_tokens} ` +
            `cache_write=${u.cache_creation_input_tokens ?? 0} ` +
            `cache_read=${u.cache_read_input_tokens ?? 0} ` +
            `toolCalls=${googleCalls} hasLocation=${Boolean(location)} stop=${final.stop_reason}`,
        );

        if (final.stop_reason === "refusal") {
          send("\n\nI can't help with that one. Ask me about somewhere in the district instead.");
        }
      } catch (err) {
        console.error("[ask-belagavi] stream failed:", err);
        send("\n\nSomething went wrong reaching the assistant. Please try again.");
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-ratelimit-remaining": String(limit.remaining),
    },
  });
}

/** A cheap probe for whether the assistant is live, used by the UI. */
export async function GET() {
  return Response.json({
    live: Boolean(process.env.ANTHROPIC_API_KEY),
    model: process.env.ANTHROPIC_API_KEY ? MODEL : null,
    maps: Boolean(process.env.GOOGLE_MAPS_API_KEY),
  });
}
