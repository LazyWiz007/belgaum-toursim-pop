import { answer } from "./local-guide/answer";

/**
 * The seam between the Ask Belagavi UI and its backend.
 *
 * ── THERE IS NO BACKEND ANY MORE ────────────────────────────────────────
 *
 * This used to POST to `/api/chat`, which called Anthropic with the whole
 * district corpus in a cache-controlled system prompt. It worked well and
 * cost real money per question — a bill that grows with the site's success,
 * on a project with no revenue behind it.
 *
 * `sendMessage` now calls `lib/local-guide`, which computes the answer in
 * the visitor's own browser from data the page already ships. No key, no
 * request, no serverless invocation, no CDN request, nothing to rate limit,
 * and no cost per answer at all.
 *
 * The shape of this module is deliberately unchanged — the same
 * `sendMessage`, the same async-iterable of string chunks — so
 * `AskBelagavi.tsx` did not have to know. That also means putting a model
 * back later is a change here and nowhere else.
 *
 * `RateLimited` is kept for the same reason: nothing throws it today, but
 * the panel still handles it, and removing it would mean deleting working
 * UI for a case that returns the moment anything server-side does.
 */

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export type SendResult = AsyncIterable<string>;

/** Kept for the UI's benefit; nothing local throws it. */
export class RateLimited extends Error {
  constructor(public retryAfter: number) {
    super(`Rate limited for ${retryAfter}s`);
    this.name = "RateLimited";
  }
}

/**
 * Typing speed.
 *
 * These numbers were set when the answer really was instant — arithmetic
 * over local data — and a little typing made it feel considered rather
 * than canned.
 *
 * That stopped being true when a model started writing the replies. The
 * answer now takes about two seconds to arrive, and at the old speed of
 * 400 characters a second a typical 2,400-character reply spent SIX more
 * seconds typing itself out after it had already arrived. Eight seconds
 * for an answer that was ready in two.
 *
 * So it is fast enough now to stay an animation rather than a wait: a
 * long reply lands in well under two seconds. The cap matters more than
 * the rate — a long answer must not be punished for being long, so the
 * tick grows with the text.
 */
const TICK_MS = 8;
const MIN_CHARS_PER_TICK = 14;
/** Longest an answer may spend typing, however long it is. */
const MAX_TYPING_MS = 1_200;

async function* stream(text: string): SendResult {
  const ticks = Math.max(1, Math.round(MAX_TYPING_MS / TICK_MS));
  const step = Math.max(MIN_CHARS_PER_TICK, Math.ceil(text.length / ticks));
  for (let i = 0; i < text.length; i += step) {
    yield text.slice(i, i + step);
    await new Promise((r) => setTimeout(r, TICK_MS));
  }
}

/**
 * Ask the model to phrase it, and fall back to our own wording.
 *
 * `/api/ask` retrieves the same facts this file would, hands them to
 * Gemini, and returns the write-up. The model is given the facts rather
 * than asked what it knows, so it cannot invent a place or a distance.
 *
 * Every failure path lands on the local answer: no key, over quota, slow,
 * offline, upstream error. The assistant loses polish, never accuracy, and
 * never shows an error — which is why the local engine was worth building
 * first rather than as a fallback afterwards.
 */
async function phrase(
  question: string,
  location: { lat: number; lng: number } | null,
): Promise<string> {
  const local = answer(question, location);
  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, location }),
      signal: AbortSignal.timeout(16_000),
    });
    if (!res.ok) return local;
    const data = (await res.json()) as { text?: string };
    const text = data.text?.trim();
    // A reply far shorter than the facts has dropped most of them. Prefer
    // the complete answer over the better-written one.
    if (!text || text.length < local.length * 0.35) return local;
    return text;
  } catch {
    return local;
  }
}

export async function sendMessage(
  messages: ChatMessage[],
  location?: { lat: number; lng: number } | null,
): Promise<SendResult> {
  const last = [...messages].reverse().find((m) => m.role === "user");
  return stream(await phrase(last?.content ?? "", location ?? null));
}

/**
 * Always true now.
 *
 * It used to report whether the deployment had an API key, so the panel
 * could label itself honestly while the assistant was a stub. The local
 * guide has no such failure mode — it works on a static export, offline,
 * with no configuration. The function stays because the panel calls it, and
 * because a server-backed mode would need it again.
 */
export async function isLive(): Promise<boolean> {
  return true;
}
