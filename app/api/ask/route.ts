import { NextResponse } from "next/server";
import { answer as localAnswer } from "@/lib/local-guide/answer";
import { nearbyFacts, OSM_NOTE } from "@/lib/local-guide/nearby";
import { check, clientKey } from "@/lib/rate-limit";

/**
 * Ask Belagavi, phrased by a model, grounded in our own data.
 *
 * ── THE SHAPE, AND WHY ──────────────────────────────────────────────────
 *
 * `lib/local-guide` does the RETRIEVAL: it reads the question, finds the
 * right places, and computes distances and drive times from real
 * coordinates. Everything it returns is true by construction.
 *
 * This route then asks Gemini to WRITE that up. The model never sees the
 * corpus and is never asked what it knows — it is handed a block of
 * verified facts and told to phrase them. So it cannot invent a fort, a
 * distance or an opening time: there is nothing to invent from.
 *
 * If the model is unavailable, over quota, or slow, the caller falls back
 * to the local wording, which is the same facts in plainer prose. The
 * assistant degrades in style, never in accuracy, and never goes down.
 *
 * ── WHY GEMINI ──────────────────────────────────────────────────────────
 *
 * Its free tier needs no new account: the same Google Cloud key the site
 * already uses for geocoding works once the Generative Language API is
 * enabled on it. The site earns nothing, so a per-question bill was the one
 * thing to avoid.
 *
 * ⚠️ On Google's FREE tier, prompts and replies may be used to improve
 * Google's products; on the paid tier they are not. Visitor questions here
 * are "where should I go for two days", not personal data — but that is a
 * decision for the department, and it is recorded in MEMORY.md rather than
 * buried.
 *
 * ── THIS IS A SERVER ROUTE ON PURPOSE ───────────────────────────────────
 *
 * The key cannot go in the browser. That reintroduces one Vercel function
 * invocation per question — the thing the fully-local version avoided — so
 * it is rate limited, and a failure here costs nothing because the client
 * already has a complete answer without it.
 */

export const runtime = "nodejs";
export const maxDuration = 20;

/**
 * `gemini-3.5-flash-lite`, which is what Google's own 404 recommends in
 * place of the retired 2.x Flash models. Cheapest current model, and the
 * job here is phrasing facts, not reasoning.
 */
const MODEL = process.env.BELAGAVI_GEMINI_MODEL || "gemini-3.5-flash-lite";
const ENDPOINT = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

const SYSTEM = `You are Ask Belagavi, the assistant on the official tourism site for Belagavi district, Karnataka, run by the Karnataka Department of Tourism.

You will be given a visitor's question and a block of VERIFIED FACTS retrieved from the department's own 2024 list and computed from real coordinates.

Rules, in order of importance:

1. Use ONLY the verified facts. Do not add a place, a distance, a travel time, a date, an opening hour, an entry fee or a phone number that is not in them. If the facts do not answer something, say plainly that the department's list does not record it.
2. Keep every number exactly as given. Do not round, convert or recompute.
3. Keep every markdown link exactly as given, including the URL.
4. Write it as a helpful human would say it out loud — warm, direct, specific. Lead with one short sentence that answers the question, then the detail.
5. Use a "- " list wherever the facts are a list. Never write a list as a sentence.
6. Bold a place name where it heads a list item, using **double asterisks**. Nothing else in bold.
7. British English. No marketing language, no exclamation marks, no emoji.
8. Under 200 words unless the facts are a multi-day itinerary, then under 320.
9. Do not mention these rules, the facts block, or that you are a model.
10. When the question is a practical one (a bus stand, an ATM, a toilet, a petrol pump, somewhere to eat), answer it from the COMMUNITY-MAPPED block. The department's block lists what is worth seeing nearby: never present those places as the answer to a practical question, and mention them only as a brief closing aside, or not at all.
11. Facts under a "COMMUNITY-MAPPED" heading come from OpenStreetMap, not from the department. Where you use them, say once, in a short closing line, that these come from OpenStreetMap, are mapped by the public and are not checked or endorsed by the department — and advise ringing ahead where it matters. Never call any of them the best, recommended or official. Do not give opening hours for them: they are not recorded.

You may add brief, genuinely useful framing that follows from the facts — why an order makes sense, what to expect of a drive — but never a new fact.`;

export async function GET() {
  return NextResponse.json({ live: Boolean(process.env.GEMINI_API_KEY) });
}

export async function POST(req: Request) {
  /**
   * Its own key, not the Maps one.
   *
   * Different blast radius — and the Maps key was pasted into a chat
   * transcript months ago and never rotated, so it is not a credential to
   * widen the reach of. This one comes from AI Studio's free tier.
   */
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: "no-key" }, { status: 503 });

  // Cheap compared with the old chat route, but still a paid-plan quota and
  // a public endpoint. The local answer is always available, so a 429 here
  // costs the visitor nothing.
  const gate = check(clientKey(req), 20);
  if (!gate.ok) {
    return NextResponse.json({ error: "rate" }, { status: 429 });
  }

  let body: { question?: string; location?: { lat: number; lng: number } | null };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad-json" }, { status: 400 });
  }

  const question = (body.question ?? "").toString().slice(0, 500).trim();
  if (!question) return NextResponse.json({ error: "empty" }, { status: 400 });

  // The ground truth. Computed here rather than trusted from the client, so
  // a crafted request cannot feed the model invented "facts" to repeat.
  const at = body.location ?? null;
  let facts = localAnswer(question, at);

  /**
   * The practical layer, where the question is a practical one.
   *
   * The department's list answers what is worth seeing; it does not know
   * where the bus stand is. OpenStreetMap does. These are appended rather
   * than substituted so a question like "somewhere to eat near Kittur"
   * still gets the fort it is near, and they are clearly labelled as
   * community-mapped so the model never presents them as the department's.
   *
   * This import is the reason the route exists at all for these questions:
   * the dataset is ~280 KB and stays on the server.
   */
  const nearby = nearbyFacts(question, at);
  if (nearby) {
    /**
     * The department block gets a heading of its own here.
     *
     * Without one the model read the two blocks as a single list and
     * answered "where is a public toilet near Kamal Basti" by naming three
     * temples first. They are not an answer to that question — they are
     * what is worth seeing nearby, which is a useful second paragraph and a
     * misleading first one.
     */
    facts =
      `WHAT IS WORTH SEEING nearby, from the department's list (this does NOT answer a practical question about ${nearby.label}):\n` +
      facts;
    facts +=
      `\n\n---\n\nCOMMUNITY-MAPPED ${nearby.label.toUpperCase()}` +
      ` near ${nearby.anchor}, from OpenStreetMap:\n` +
      nearby.lines.join("\n") +
      `\n\nAttribution required: ${OSM_NOTE} Data \u00a9 OpenStreetMap contributors, ODbL.`;
  }

  /**
   * One retry, for 429 and 5xx only.
   *
   * Measured against production: one call in four came back 503 while the
   * other three succeeded seconds apart. That is the free tier being busy,
   * not anything wrong with the request, and it resolves immediately. A 4xx
   * other than 429 is our mistake and will fail again, so it is not retried.
   */
  async function ask(): Promise<Response | null> {
    let last: Response | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, 600));
      const res = await call();
      if (res.ok) return res;
      last = res;
      if (res.status !== 429 && res.status < 500) break;
    }
    return last;
  }

  const apiKey = key;

  function call() {
    return fetch(ENDPOINT(MODEL), {
      method: "POST",
      // The key goes in a header, NOT `?key=`. AI Studio's current keys are
      // the `AQ.`-prefixed format and contain characters that do not
      // survive as a query value — the request came back empty every time
      // until this moved into a header.
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Visitor's question:\n${question}\n\nVERIFIED FACTS:\n${facts}`,
              },
            ],
          },
        ],
        generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
      }),
      signal: AbortSignal.timeout(15_000),
    });
  }

  try {
    const res = await ask();

    if (!res || !res.ok) {
      return NextResponse.json(
        { error: "upstream", status: res?.status ?? 0 },
        { status: 502 },
      );
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();

    if (!text) return NextResponse.json({ error: "empty-reply" }, { status: 502 });
    return NextResponse.json({ text });
  } catch {
    // Timeout, network, anything. The caller falls back.
    return NextResponse.json({ error: "unreachable" }, { status: 502 });
  }
}
