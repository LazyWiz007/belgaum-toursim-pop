/**
 * The seam between the Ask Belagavi UI and its backend.
 *
 * `sendMessage` streams from `/api/chat`, which calls Anthropic with the
 * district corpus in a cache-controlled system prompt.
 *
 * When the deployment has no `ANTHROPIC_API_KEY` the route answers 503 and
 * this falls back to canned replies, so the site still demonstrates the
 * interaction rather than showing an error. `isLive()` lets the panel label
 * itself honestly either way.
 */

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export type SendResult = AsyncIterable<string>;

/** Thrown for a rate limit, so the UI can say something useful. */
export class RateLimited extends Error {
  constructor(public retryAfter: number) {
    super(`Rate limited for ${retryAfter}s`);
    this.name = "RateLimited";
  }
}

// ── Live path ──────────────────────────────────────────────────────────────

async function* readStream(body: ReadableStream<Uint8Array>): SendResult {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value, { stream: true });
      if (text) yield text;
    }
    const tail = decoder.decode();
    if (tail) yield tail;
  } finally {
    reader.releaseLock();
  }
}

export async function sendMessage(
  messages: ChatMessage[],
  location?: { lat: number; lng: number } | null,
): Promise<SendResult> {
  let res: Response;
  try {
    res = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...(location ? { location } : {}),
        messages: messages
          // The UI appends an empty assistant message to stream into; the
          // API has no use for it.
          .filter((m) => m.content.trim().length > 0)
          .map(({ role, content }) => ({ role, content })),
      }),
    });
  } catch {
    // Offline or the dev server is down. Canned is better than nothing.
    return replay(pickCanned(lastQuestion(messages)));
  }

  if (res.status === 429) {
    throw new RateLimited(Number(res.headers.get("retry-after") ?? 30));
  }

  // 503 means the deployment has no key configured — the documented
  // fallback, not a failure.
  if (res.status === 503 || !res.ok || !res.body) {
    return replay(pickCanned(lastQuestion(messages)));
  }

  return readStream(res.body);
}

/** Whether the deployment actually has a model behind it. */
export async function isLive(): Promise<boolean> {
  try {
    const res = await fetch("/api/chat", { method: "GET" });
    if (!res.ok) return false;
    const data = (await res.json()) as { live?: boolean };
    return Boolean(data.live);
  } catch {
    return false;
  }
}

// ── Fallback path ──────────────────────────────────────────────────────────

const CANNED: Record<string, string> = {
  default:
    "I'm not connected on this deployment yet — an API key hasn't been configured. " +
    "Once it is, I'll know all 101 destinations the Department of Tourism lists for Belagavi district.",
  savadatti:
    "Saundatti Yellamma sits on a hilltop above the Malaprabha. The temple dates to 1514 and draws the largest crowds in the district by a wide margin. " +
    "I'm running on canned answers right now, so check with the department before planning around that.",
  itinerary:
    "Two days would take in Belagavi Fort and Kamal Basadi on the first morning, Kittur Fort after lunch, then Saundatti and Sogal on the second day. " +
    "Once I'm connected I'll build this around where you're staying and when you're travelling.",
  kunda:
    "Kunda is the city's own sweet — milk cooked down for hours until it caramelises. " +
    "The shops around the old city are where people send you. I'll have specifics once I'm connected.",
};

function lastQuestion(messages: ChatMessage[]): string {
  return messages.filter((m) => m.role === "user").at(-1)?.content ?? "";
}

function pickCanned(prompt: string): string {
  const p = prompt.toLowerCase();
  if (/savadatti|saundatti|yellamma/.test(p)) return CANNED.savadatti!;
  if (/day|trip|itinerar/.test(p)) return CANNED.itinerary!;
  if (/kunda|eat|food/.test(p)) return CANNED.kunda!;
  return CANNED.default!;
}

/** Word by word, so the fallback exercises the same streaming UI. */
async function* replay(text: string): SendResult {
  await new Promise((r) => setTimeout(r, 300));
  for (const part of text.split(/(\s+)/)) {
    await new Promise((r) => setTimeout(r, 16 + Math.random() * 22));
    yield part;
  }
}
