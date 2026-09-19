/**
 * Shared plumbing for the Google Maps Platform calls.
 *
 * COST IS THE POINT OF THIS FILE. Places lookups bill at $32 per 1,000 after
 * a 5,000/month free tier, on a public endpoint that anyone can hit. Every
 * safeguard here exists because an unguarded loop against that SKU is how a
 * government department gets a surprise invoice.
 *
 * TERMS: Google Maps Content must not be cached or stored by the LLM, and
 * must not be persisted by us beyond what the Service Specific Terms allow
 * (Place IDs indefinitely, coordinates 30 days, other content not at all).
 * Nothing in here writes Google content to disk or into the Anthropic prompt
 * cache — results go into the message turn only.
 */

export const GOOGLE_KEY = process.env.GOOGLE_MAPS_API_KEY;

export function googleConfigured(): boolean {
  return Boolean(GOOGLE_KEY);
}

/**
 * Grounding Lite's own published quota for search_places is 100/minute and
 * 1,000/day. We sit under it deliberately — the daily cap doubles as a
 * spend ceiling, and hitting Google's limit would surface as an error to a
 * visitor rather than a graceful fallback.
 */
const DAILY_PLACE_BUDGET = Number(process.env.GOOGLE_DAILY_PLACE_BUDGET ?? 800);

type Counter = { day: string; count: number };
const counters = new Map<string, Counter>();

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns false when the budget for `bucket` is spent for the day.
 *
 * In-memory, so on serverless the real ceiling is `budget × instances` —
 * the same caveat as lib/rate-limit.ts, and it moves to a shared store at
 * the same time.
 */
export function withinDailyBudget(bucket: string, budget = DAILY_PLACE_BUDGET): boolean {
  const day = today();
  const c = counters.get(bucket);
  if (!c || c.day !== day) {
    counters.set(bucket, { day, count: 1 });
    return true;
  }
  if (c.count >= budget) return false;
  c.count += 1;
  return true;
}

export function budgetRemaining(bucket: string, budget = DAILY_PLACE_BUDGET): number {
  const c = counters.get(bucket);
  if (!c || c.day !== today()) return budget;
  return Math.max(0, budget - c.count);
}

/** Every Google call fails soft — the assistant falls back to our own data. */
export class GoogleUnavailable extends Error {
  constructor(
    message: string,
    readonly reason: "no-key" | "budget" | "quota" | "error",
  ) {
    super(message);
    this.name = "GoogleUnavailable";
  }
}

/** A fetch with a timeout, so a slow Google call cannot hang a chat turn. */
export async function googleFetch(
  url: string,
  init: RequestInit & { timeoutMs?: number } = {},
): Promise<Response> {
  if (!GOOGLE_KEY) throw new GoogleUnavailable("No GOOGLE_MAPS_API_KEY", "no-key");

  const { timeoutMs = 6000, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...rest, signal: controller.signal });
    if (res.status === 429) throw new GoogleUnavailable("Google rate limit", "quota");
    return res;
  } catch (err) {
    if (err instanceof GoogleUnavailable) throw err;
    throw new GoogleUnavailable(
      err instanceof Error ? err.message : "Google request failed",
      "error",
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * What every Google-backed tool returns, so the attribution Google requires
 * travels with the data rather than being bolted on at render time.
 */
export type Attributed<T> = {
  data: T;
  /** Google's own attribution strings. Must be shown with the content. */
  attribution: string[];
};
