/**
 * A small fixed-window rate limiter for /api/chat.
 *
 * WHY THIS EXISTS: /api/chat spends money on every request and is public.
 * Without a limit in front of it, anyone with curl can run up the
 * department's Anthropic bill.
 *
 * WHAT IT IS NOT: this is in-memory, so on a serverless platform each
 * instance keeps its own counter and the effective limit is
 * `LIMIT × instances`. It stops casual abuse and accidental loops. It does
 * not stop a determined attacker.
 *
 * Before this takes real traffic, swap the Map for a shared store — Vercel KV
 * or Upstash Redis. `check()` is deliberately the whole interface so that
 * change touches this file only.
 */

const WINDOW_MS = 60_000;
const LIMIT = 12;

/** Stop the map growing without bound on a long-lived instance. */
const MAX_TRACKED = 10_000;

type Entry = { count: number; resetAt: number };
const hits = new Map<string, Entry>();

function sweep(now: number) {
  for (const [key, entry] of hits) {
    if (entry.resetAt <= now) hits.delete(key);
  }
  // If a flood of unique IPs outpaces expiry, drop the oldest wholesale
  // rather than let the process grow until it falls over.
  if (hits.size > MAX_TRACKED) hits.clear();
}

export type RateLimitResult = {
  ok: boolean;
  /** Requests left in the current window. */
  remaining: number;
  /** Seconds until the window resets — for the Retry-After header. */
  retryAfter: number;
};

/**
 * @param limit Requests allowed per window. Defaults to the chat endpoint's
 *   ceiling. `/api/mcp` passes a higher one — it costs bandwidth rather than
 *   model tokens, and a legitimate MCP client makes many small calls in a
 *   session. Callers should namespace their keys so the buckets stay apart.
 */
export function check(key: string, limit: number = LIMIT): RateLimitResult {
  const now = Date.now();
  if (Math.random() < 0.02) sweep(now);

  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }

  entry.count += 1;
  const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
  if (entry.count > limit) {
    return { ok: false, remaining: 0, retryAfter };
  }
  return { ok: true, remaining: limit - entry.count, retryAfter };
}

/**
 * Best-effort client identity.
 *
 * `x-forwarded-for` is spoofable in general, but on Vercel and most managed
 * platforms the edge overwrites it, so the left-most entry is the real
 * client. Everything unidentifiable shares one bucket, which is the safe
 * direction to fail.
 */
export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export const RATE_LIMIT = { WINDOW_MS, LIMIT } as const;
