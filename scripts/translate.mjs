/**
 * Drafts the Kannada catalogue from the English one, using Claude.
 *
 *   npm run translate            # translate what has changed
 *   npm run translate -- --all   # ignore the cache and redo everything
 *   npm run translate -- --dry   # print the ledger and the prompt, spend nothing
 *
 * Reads  `messages/en.json`
 * Writes `messages/kn.json`                  (the draft)
 *        `messages/.translate-cache.json`    (hashes + per-string confidence)
 *
 * ── THIS PRODUCES A DRAFT ───────────────────────────────────────────────
 *
 * **Every string needs a fluent reader before the site is published.** Machine
 * Kannada on a Karnataka government site, in the state's own language, is worse
 * than English. The cache records a confidence per string precisely so the
 * reviewer can start with the ones the model was unsure about rather than
 * reading 442 strings cold; `npm run translate -- --report` prints that list.
 *
 * ── WHY CLAUDE AND NOT CLOUD TRANSLATION ────────────────────────────────
 *
 * This script used to call Google Cloud Translation v2, and never once ran —
 * the API is not enabled on `GOOGLE_MAPS_API_KEY`, so every call came back 403.
 * Claude needs no new billing decision (`ANTHROPIC_API_KEY` already runs Ask
 * Belagavi), and it can do three things Translate v2 cannot:
 *
 *  1. Reproduce ICU and markup instead of mangling it. The old script masked
 *     `{count}` and `<em>` behind opaque tokens and **skipped** the four
 *     `{count, plural, …}` strings entirely as "human work". Claude can be told
 *     to keep the syntax byte-exact and translate inside the plural branches,
 *     which is the whole message rather than most of it.
 *  2. Hold a register. This is a state government site: formal, plain, no
 *     marketing lift. Translate v2 has no such notion.
 *  3. Say when it is unsure, which is what makes the human review affordable.
 *
 * ── WHAT IT STILL MUST NOT TOUCH ────────────────────────────────────────
 *
 * Proper nouns — place names, taluk names, dynasties, people, the department's
 * own name. A wrong place name on a tourism site is the one error that actually
 * misdirects somebody. They are masked out and restored afterwards, so the model
 * never sees them and cannot "improve" them. They stay in Latin script inside
 * Kannada text, which is normal on Indian government sites; transliterating them
 * is a separate, human job.
 *
 * The department's 111 destination descriptions are NOT here and must not be
 * added: they are the department's own words, their Kannada has to come from the
 * department, and `lib/corpus.ts` pins them under a golden hash. See
 * `messages/README.md`.
 */

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { flattenStrings, nest } from "./lib/message-tree.mjs";

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.BELAGAVI_TRANSLATE_MODEL ?? "claude-opus-5";
const SOURCE = "messages/en.json";
const OUT = "messages/kn.json";
const CACHE = "messages/.translate-cache.json";
const TARGET_NAME = "Kannada";

/**
 * Strings per request.
 *
 * Small enough that one bad response costs little and the model keeps the whole
 * batch in view; large enough that the cached system block is amortised. Batches
 * are grouped by namespace, so a request tends to be one screen of the site —
 * all of `filters.*` together reads as a set rather than as 17 orphans.
 */
const BATCH = 40;

/*
 * Output ceiling per request.
 *
 * Generous on purpose. The worst batch is ~3,000 characters of English, and
 * Kannada tokenises far more heavily than Latin script — an Indic codepoint can
 * cost a token on its own — so the reply plus its JSON scaffolding, confidences
 * and notes can run several times the input. At 8192 the longest batches
 * (`about`, `plan`, `planPages`) sat close enough to the ceiling that a
 * truncated reply was a real risk, and a truncated reply is invalid JSON: the
 * batch would fail for a reason that looked like a parse bug.
 */
const MAX_TOKENS = 16384;

const REDO = process.argv.includes("--all");
const DRY = process.argv.includes("--dry");
const REPORT = process.argv.includes("--report");

/**
 * Terms the model never sees.
 *
 * Each is swapped for a numbered placeholder before the call and put back
 * after, so the model never sees the name and cannot "improve" it. See TOKEN
 * below for why the placeholder is visible rather than invisible.
 */
function protectedTerms(destinations, taluks) {
  const terms = new Set([
    "Belagavi", "Belgaum", "Karnataka", "Bengaluru", "Mysuru", "Goa",
    "Maharashtra", "Department of Tourism", "Government of Karnataka",
    "Ask Belagavi", "Kannada", "Konkani", "Marathi",
    // Dynasties and people — transliteration, not translation.
    "Ratta", "Rattas", "Kadamba", "Kadambas", "Yadava", "Yadavas",
    "Hoysala", "Hoysalas", "Bahmani", "Adil Shahi", "Adil Shahis",
    "Maratha", "Marathas", "Rani Chennamma", "Chennamma", "Sangolli Rayanna",
    "Gandhi", "Mahatma Gandhi", "Vivekananda", "Shivaji",
    "Indian National Congress", "Congress Well",
    "Visvesvaraya Technological University",
  ]);
  for (const t of taluks) terms.add(t);
  for (const d of destinations) terms.add(d);
  // Longest first, so "Rani Chennamma" is matched before "Chennamma".
  return [...terms].filter(Boolean).sort((a, b) => b.length - a.length);
}

/*
 * The placeholder a masked proper noun leaves behind.
 *
 * ⟦0⟧, ⟦1⟧ — VISIBLE, deliberately. The Google-era version of this script used
 * U+2063 INVISIBLE SEPARATOR around the digit, which was a reasonable choice for
 * a statistical translator that would leave anything strange alone. It is a bad
 * choice for a language model: the token cannot be seen in the prompt (the
 * example in the system prompt rendered as a bare "0"), cannot be reasoned about
 * when deciding where a proper noun belongs in Kannada word order, and any
 * separator quietly dropped in the JSON round trip costs the whole string —
 * `tokensIntact` rejects it and it stays English.
 *
 * `⟦` and `⟧` (U+27E6/U+27E7) appear nowhere in the catalogue, checked, so there
 * is nothing to collide with.
 */
const TOKEN = (i) => `\u27E6${i}\u27E7`;
const TOKEN_RE = /\u27E6(\d+)\u27E7/g;

function mask(text, terms) {
  const found = [];
  let out = text;
  for (const term of terms) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g");
    out = out.replace(re, (m) => {
      found.push(m);
      return TOKEN(found.length - 1);
    });
  }
  return { masked: out, found };
}

function unmask(text, found) {
  return text.replace(TOKEN_RE, (_, i) => found[Number(i)] ?? "");
}

/** Every mask token that went out must come back, exactly once. */
function tokensIntact(masked, translated) {
  const of = (s) => (s.match(TOKEN_RE) ?? []).sort().join(",");
  return of(masked) === of(translated);
}

const ICU_OR_TAG = /\{[^{}]*\}|<\/?[a-zA-Z][^>]*>/g;

/** Placeholders and tags must survive untouched — a translated one is a crash. */
function markupIntact(source, translated) {
  const of = (s) => (s.match(ICU_OR_TAG) ?? []).sort().join(",");
  return of(source) === of(translated);
}

const SYSTEM = `You translate interface text for the official tourism website of Belagavi district, Karnataka, from English into ${TARGET_NAME}.

REGISTER
- This is a state government site. Write formal, plain, contemporary ${TARGET_NAME} — the register of an official public-information site, not literary and not colloquial.
- No marketing language, no exclamation marks, no emoji. The English has none; do not add any.
- Keep it short. If the English is three words, the ${TARGET_NAME} is about three words. These are buttons, labels and headings in a fixed layout, and a translation twice the length breaks it.
- Match the sentence count of the English exactly. Do not merge, split, explain or embellish.

THINGS YOU MUST REPRODUCE EXACTLY, CHARACTER FOR CHARACTER
- Placeholders shaped like \u27E60\u27E7 or \u27E612\u27E7 — a number inside white square brackets. Each stands for a proper noun (a place, a taluk, a dynasty, a person) removed before sending. Put every placeholder back exactly as it appears, in the position ${TARGET_NAME} word order requires. Never translate one, never change its number, never drop or duplicate one, and never invent one that was not there.
- ICU placeholders in braces: {count}, {name}, {taluk}, {query}, {date}. Keep the brace and the English identifier inside it.
- ICU plural and select syntax: {count, plural, one{...} other{...}} and {n, selectordinal, ...}. Keep the structure and the English keywords (plural, select, selectordinal, one, two, few, many, other) in Latin letters. Translate only the text INSIDE each branch. ${TARGET_NAME} plural rules differ from English — if a branch does not apply, still provide it, using the form a ${TARGET_NAME} reader would expect.
- Markup tags: <em>, <link>, <kbd>, <ordinal> and their closing tags. Keep them in place around the words they wrapped in the English.

DO NOT
- Do not translate anything inside a \u27E6n\u27E7 placeholder, a brace, or an angle bracket.
- Do not add a fact the English does not state, and do not remove one. Several of these strings say what the department has not confirmed; that hedging is the point and must survive.
- Do not transliterate the \u27E6n\u27E7 placeholders, and do not write the proper noun back in yourself. They are restored afterwards as Latin-script names, which is deliberate: Latin-script proper nouns inside ${TARGET_NAME} text are normal on Indian government sites, and transliterating them is a separate human job.

OUTPUT
Return ONLY a JSON object, no prose and no code fence:
{"translations":{"<key>":{"text":"<${TARGET_NAME}>","confidence":"high"|"medium"|"low","note":"<short reason, only when not high>"}}}
Use every key you were given and no others. Set confidence to medium or low when the English is ambiguous out of context, when a term has no settled ${TARGET_NAME} equivalent, or when you had to choose a register — and say which in the note, in English, for the human reviewer.`;

const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 12);

/** The namespace a dotted key belongs to, for batching. */
const namespaceOf = (key) => key.split(".")[0];

function parseResponse(text) {
  // Be forgiving about a stray fence; be strict about the shape.
  const body = text.trim().replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    throw new Error(`Model did not return JSON. First 200 chars:\n${body.slice(0, 200)}`);
  }
  if (!parsed || typeof parsed.translations !== "object" || parsed.translations === null) {
    throw new Error(`Model returned JSON without a "translations" object.`);
  }
  return parsed.translations;
}

async function translateBatch(client, chunk) {
  const payload = Object.fromEntries(chunk.map((c) => [c.key, c.masked]));
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: [
      // One cache breakpoint, on the block that never changes between batches.
      // Same shape as lib/system-prompt.ts, for the same reason.
      { type: "text", text: SYSTEM, cache_control: { type: "ephemeral", ttl: "1h" } },
    ],
    messages: [
      {
        role: "user",
        content: `Translate these ${chunk.length} strings into ${TARGET_NAME}.\n\n${JSON.stringify(payload, null, 2)}`,
      },
    ],
  });

  // Say so plainly. Truncation otherwise surfaces as "did not return JSON",
  // which sends you looking for a parsing bug instead of raising the ceiling.
  if (message.stop_reason === "max_tokens") {
    throw new Error(
      `Reply hit max_tokens (${MAX_TOKENS}) and is truncated. Lower BATCH or raise MAX_TOKENS.`,
    );
  }

  const text = message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");

  return { translations: parseResponse(text), usage: message.usage };
}

async function main() {
  const en = JSON.parse(await readFile(SOURCE, "utf8"));
  const all = flattenStrings(en);

  const cache = existsSync(CACHE) ? JSON.parse(await readFile(CACHE, "utf8")) : { strings: {} };

  if (REPORT) {
    // Least confident first — that is the order to review in.
    const rank = { low: 0, medium: 1 };
    const rows = Object.entries(cache.strings ?? {})
      .filter(([, v]) => v.confidence && v.confidence !== "high")
      .sort(
        ([ka, a], [kb, b]) =>
          (rank[a.confidence] ?? 2) - (rank[b.confidence] ?? 2) || ka.localeCompare(kb),
      );
    if (!rows.length) {
      console.log("Nothing flagged. Either the draft is all high-confidence, or it has not run yet.");
      return;
    }
    console.log(`${rows.length} strings the model was unsure about — review these first:\n`);
    for (const [key, v] of rows) {
      console.log(`${v.confidence.toUpperCase().padEnd(6)} ${key}`);
      console.log(`       en: ${v.en}`);
      console.log(`       kn: ${v.kn}`);
      if (v.note) console.log(`       why: ${v.note}`);
      console.log();
    }
    return;
  }

  if (!KEY && !DRY) {
    console.error("No ANTHROPIC_API_KEY. Put it in .env.local (see .env.example).");
    process.exit(1);
  }

  const { DESTINATIONS, taluks } = await import("../content/destinations.ts");
  const terms = protectedTerms(
    DESTINATIONS.map((d) => d.name),
    taluks().map((t) => t.taluk),
  );

  // Anything already in the draft is kept unless the English moved underneath
  // it, so a reviewer's correction survives every later run.
  const draft = existsSync(OUT)
    ? new Map(flattenStrings(JSON.parse(await readFile(OUT, "utf8"))))
    : new Map();

  const done = [];
  const todo = [];
  for (const [key, source] of all) {
    if (!source.trim()) continue;
    const h = hash(source);
    const cached = cache.strings?.[key];
    const existing = draft.get(key);
    if (!REDO && existing !== undefined && cached?.hash === h) {
      done.push([key, existing]);
    } else if (!REDO && existing !== undefined && !cached) {
      // In the draft but never machine-written: a human put it there. Keep it.
      done.push([key, existing]);
      cache.strings[key] = { hash: h, en: source, kn: existing, human: true };
    } else {
      todo.push({ key, en: source, h, ...mask(source, terms) });
    }
  }

  // Group by namespace so each request is a coherent part of the site.
  todo.sort((a, b) => namespaceOf(a.key).localeCompare(namespaceOf(b.key)) || a.key.localeCompare(b.key));

  const chars = todo.reduce((s, t) => s + t.en.length, 0);
  console.log(`${all.length} strings in ${SOURCE} → ${OUT}`);
  console.log(`  ${done.length} kept (unchanged since last run, or human-written)`);
  console.log(`  ${todo.length} to translate — ${chars} characters, ~${Math.ceil(todo.length / BATCH)} requests`);
  console.log(`  model: ${MODEL}`);

  if (DRY) {
    console.log(`\n--dry: nothing sent. The system prompt is ${SYSTEM.length} characters.\n`);
    console.log(SYSTEM);
    return;
  }
  if (!todo.length) {
    console.log("\nNothing to do.");
    return;
  }

  const client = new Anthropic({ apiKey: KEY });
  let cacheWrite = 0;
  let cacheRead = 0;
  let outTokens = 0;
  const suspect = [];

  for (let i = 0; i < todo.length; i += BATCH) {
    const chunk = todo.slice(i, i + BATCH);

    /*
     * One bad batch must not cost the other eleven.
     *
     * Everything already translated is on disk (written after each batch), so
     * the useful behaviour on a failure is to record which strings were lost,
     * carry on, and let a re-run pick them up — the cache means only the
     * missing ones are paid for again. Aborting here would strand the rest of
     * the catalogue for a single malformed reply.
     */
    let translations;
    let usage;
    try {
      ({ translations, usage } = await translateBatch(client, chunk));
    } catch (err) {
      for (const c of chunk) suspect.push([c.key, `batch failed: ${err.message}`]);
      process.stdout.write(`  ${Math.min(i + BATCH, todo.length)}/${todo.length} — batch failed\n`);
      continue;
    }

    cacheWrite += usage.cache_creation_input_tokens ?? 0;
    cacheRead += usage.cache_read_input_tokens ?? 0;
    outTokens += usage.output_tokens ?? 0;

    for (const c of chunk) {
      const got = translations[c.key];
      if (!got || typeof got.text !== "string" || !got.text.trim()) {
        suspect.push([c.key, "the model returned nothing for this key"]);
        continue;
      }
      if (!tokensIntact(c.masked, got.text)) {
        suspect.push([c.key, "proper-noun tokens came back altered — left in English"]);
        continue;
      }
      const kn = unmask(got.text, c.found);
      if (!markupIntact(c.en, kn)) {
        suspect.push([c.key, "ICU placeholders or tags came back altered — left in English"]);
        continue;
      }
      done.push([c.key, kn]);
      cache.strings[c.key] = {
        hash: c.h,
        en: c.en,
        kn,
        machine: true,
        confidence: got.confidence ?? "medium",
        ...(got.note ? { note: got.note } : {}),
      };
    }

    // Written every batch, not once at the end: a failure halfway through a
    // 442-string run should cost the current batch, not the whole run.
    await writeFile(OUT, `${JSON.stringify(nest(done, en), null, 2)}\n`);
    await writeFile(CACHE, `${JSON.stringify(cache, null, 2)}\n`);
    process.stdout.write(`  ${Math.min(i + BATCH, todo.length)}/${todo.length} translated\r`);
  }
  console.log();

  const flagged = Object.entries(cache.strings).filter(
    ([, v]) => v.confidence && v.confidence !== "high",
  ).length;

  console.log(`\nWrote ${OUT} — ${done.length} of ${all.length} strings.`);
  console.log(`Tokens: ${outTokens} out, cache ${cacheWrite} written / ${cacheRead} read.`);
  if (cacheRead === 0 && todo.length > BATCH) {
    console.log("⚠ cache_read stayed at 0 across batches — the system block is not caching.");
  }

  if (suspect.length) {
    console.log(`\n⚠ ${suspect.length} strings were REJECTED and left in English:`);
    for (const [key, why] of suspect) console.log(`  ${key} — ${why}`);
    console.log("  Re-run to retry them. If one keeps failing, translate it by hand.");
  }

  console.log(`\n${flagged} strings are flagged medium or low confidence.`);
  console.log("Run `npm run translate -- --report` for that list, English beside");
  console.log(`${TARGET_NAME}, with the model's reason. Start the review there.`);
  console.log("\nThis is MACHINE translation. It needs a fluent reader before the");
  console.log("site is published — see messages/README.md.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
