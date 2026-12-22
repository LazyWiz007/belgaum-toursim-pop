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
 * The answer is ready instantly — it is arithmetic over local data, not
 * generation — but it is streamed out rather than dumped whole, because the
 * panel was built around a stream and a wall of text appearing in a single
 * frame reads as a canned response rather than an answer. This is
 * presentation, and it is the only reason any delay exists here.
 */
const CHARS_PER_TICK = 4;
const TICK_MS = 10;

async function* stream(text: string): SendResult {
  for (let i = 0; i < text.length; i += CHARS_PER_TICK) {
    yield text.slice(i, i + CHARS_PER_TICK);
    await new Promise((r) => setTimeout(r, TICK_MS));
  }
}

export async function sendMessage(
  messages: ChatMessage[],
  location?: { lat: number; lng: number } | null,
): Promise<SendResult> {
  const last = [...messages].reverse().find((m) => m.role === "user");
  return stream(answer(last?.content ?? "", location ?? null));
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
