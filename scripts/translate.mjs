/**
 * Drafts a Kannada catalogue from the English one.
 *
 *   npm run translate          # translate what has changed
 *   npm run translate -- --all # ignore the cache and redo everything
 *
 * Reads  `messages/en.json`
 * Writes `messages/kn.partial.json`  (the draft, nested exactly like en.json)
 *        `messages/.translate-cache.json`  (hashes, so a rerun is cheap)
 *
 * ── THIS PRODUCES A DRAFT, NOT A CATALOGUE ──────────────────────────────
 *
 * The output filename is `.partial` on purpose and nothing loads it:
 * `i18n/request.ts` imports `messages/${locale}.json` and `kn` is not in
 * `routing.locales`. Publishing Kannada is a deliberate, separate act —
 * see `messages/README.md`. **Every string needs a fluent reader first.**
 * Machine Kannada on a Karnataka government site, in the state's own
 * language, is worse than English.
 *
 * ── WHY BUILD TIME AND NOT RUNTIME ──────────────────────────────────────
 *
 * Translating per page view would cost per character on every visit, add
 * latency, and keep the Kannada out of the HTML where no crawler would see
 * it. Doing it once makes it *reviewable*: a human edits the file and the
 * fix survives. The cache is keyed on a hash of the English, so an edited
 * sentence is re-translated and a reviewed one is left alone.
 *
 * ── WHAT THE TRANSLATOR NEVER SEES ──────────────────────────────────────
 *
 * 1. Proper nouns — place names, taluk names, dynasties, people, the
 *    department's own name. MT mangles exactly these, and a wrong place name
 *    on a tourism site is the one error that actually misdirects somebody.
 *    They are masked out and restored afterwards, staying in Latin script
 *    inside Kannada text, which is normal on Indian government sites.
 *    Transliterating them is a separate, human job.
 * 2. ICU placeholders (`{count}`) and rich-text tags (`<em>`, `<link>`) —
 *    masked, because a translated `{ᴄᴏᴜɴᴛ}` is a runtime error, not a typo.
 *
 * Strings carrying ICU **plural/select** syntax are skipped entirely rather
 * than mangled: their structure encodes grammar, and Kannada's plural rules
 * are not English's. They are listed at the end as human work.
 *
 * ── STATUS: THIS HAS NEVER RUN ──────────────────────────────────────────
 *
 * Cloud Translation is not enabled on `GOOGLE_MAPS_API_KEY` — the call comes
 * back 403. Enabling it is a billing decision on the department's account.
 */

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";

const KEY = process.env.GOOGLE_MAPS_API_KEY;
const SOURCE = "messages/en.json";
const OUT = "messages/kn.partial.json";
const CACHE = "messages/.translate-cache.json";
const ENDPOINT = "https://translation.googleapis.com/language/translate/v2";
const TARGET = "kn";
/** Google's own cap is 128 segments per request; stay well under it. */
const BATCH = 64;
const REDO = process.argv.includes("--all");

/** `{count, plural, …}` and friends. Grammar, not words — leave to a human. */
const COMPLEX_ICU = /\{[^{}]*,\s*(plural|select|selectordinal)\s*,/;

/**
 * Terms the translator never sees.
 *
 * Each is swapped for an opaque token before the call and put back after.
 * Tokens are shaped so no translator will "helpfully" translate them, and
 * so they survive a round trip intact.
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

/** Proper nouns, ICU placeholders and rich-text tags, all held back. */
function mask(text, terms) {
  const found = [];
  const token = () => `⁣${found.length - 1}⁣`;
  let out = text;

  // Markup and placeholders first: they are unambiguous.
  out = out.replace(/<\/?[a-zA-Z][^>]*>|\{[^{}]+\}/g, (m) => {
    found.push(m);
    return token();
  });

  for (const term of terms) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g");
    out = out.replace(re, (m) => {
      found.push(m);
      return token();
    });
  }
  return { masked: out, found };
}

function unmask(text, found) {
  return text.replace(/⁣(\d+)⁣/g, (_, i) => found[Number(i)] ?? "");
}

async function translateBatch(strings) {
  const res = await fetch(`${ENDPOINT}?key=${KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: strings, target: TARGET, source: "en", format: "text" }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Translation API ${res.status}: ${body.slice(0, 300)}`);
  }
  const json = await res.json();
  return json.data.translations.map((t) => t.translatedText);
}

const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 12);

/** `{a: {b: "x"}}` -> `[["a.b", "x"]]` */
function flatten(node, trail = []) {
  return Object.entries(node).flatMap(([k, v]) =>
    typeof v === "string" ? [[[...trail, k].join("."), v]] : flatten(v, [...trail, k]),
  );
}

/** `[["a.b", "x"]]` -> `{a: {b: "x"}}`, key order following `shape`. */
function nest(pairs, shape) {
  const flat = new Map(pairs);
  const build = (node, trail) => {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      const path = [...trail, k];
      if (typeof v === "string") {
        const hit = flat.get(path.join("."));
        if (hit !== undefined) out[k] = hit;
      } else {
        const child = build(v, path);
        if (Object.keys(child).length) out[k] = child;
      }
    }
    return out;
  };
  return build(shape, []);
}

async function main() {
  if (!KEY) {
    console.error("No GOOGLE_MAPS_API_KEY. Set it in .env.local.");
    process.exit(1);
  }

  const en = JSON.parse(await readFile(SOURCE, "utf8"));
  const { DESTINATIONS, taluks } = await import("../content/destinations.ts");
  const terms = protectedTerms(
    DESTINATIONS.map((d) => d.name),
    taluks().map((t) => t.taluk),
  );

  const all = flatten(en);
  const skipped = all.filter(([, v]) => COMPLEX_ICU.test(v));
  const jobs = all.filter(([, v]) => v.trim() && !COMPLEX_ICU.test(v));

  const cache = existsSync(CACHE) ? JSON.parse(await readFile(CACHE, "utf8")) : { strings: {} };
  // Anything already in the draft counts as reviewed-or-drafted; keep it
  // unless its English has changed underneath it.
  const draft = existsSync(OUT) ? new Map(flatten(JSON.parse(await readFile(OUT, "utf8")))) : new Map();

  const done = [];
  const todo = [];
  for (const [key, source] of jobs) {
    const h = hash(source);
    const cached = cache.strings?.[key];
    const existing = draft.get(key);
    if (!REDO && existing !== undefined && cached?.hash === h) {
      done.push([key, existing]);
    } else if (!REDO && existing !== undefined && !cached) {
      // Hand-written, never machine-touched (the seed carried over from the
      // old ui-strings dictionary). Never silently overwrite a human.
      done.push([key, existing]);
      cache.strings[key] = { hash: h, en: source, human: true };
    } else {
      todo.push({ key, en: source, h });
    }
  }

  const chars = todo.reduce((s, t) => s + t.en.length, 0);
  console.log(`${all.length} strings in ${SOURCE}.`);
  console.log(`  ${done.length} kept (cached or human-written)`);
  console.log(`  ${skipped.length} skipped — ICU plural/select, human work`);
  console.log(`  ${todo.length} to translate (${chars} characters)`);

  if (todo.length) {
    for (let i = 0; i < todo.length; i += BATCH) {
      const chunk = todo.slice(i, i + BATCH);
      const masked = chunk.map((c) => mask(c.en, terms));
      const translated = await translateBatch(masked.map((m) => m.masked));
      chunk.forEach((c, j) => {
        const kn = unmask(translated[j], masked[j].found);
        done.push([c.key, kn]);
        cache.strings[c.key] = { hash: c.h, en: c.en, kn, machine: true };
      });
      process.stdout.write(`  ${Math.min(i + BATCH, todo.length)}/${todo.length}\r`);
    }
    console.log();
  }

  await writeFile(OUT, `${JSON.stringify(nest(done, en), null, 2)}\n`);
  await writeFile(CACHE, `${JSON.stringify(cache, null, 2)}\n`);

  console.log(`\nWrote ${OUT} — ${done.length} of ${all.length} strings.`);
  if (skipped.length) {
    console.log(`\n${skipped.length} strings need a human (ICU plural/select):`);
    for (const [k] of skipped) console.log(`  ${k}`);
  }
  console.log("\nThis is MACHINE translation and nothing loads this file.");
  console.log("Proper nouns, placeholders and markup were held back from the");
  console.log("translator. It needs a native Kannada read before it ships —");
  console.log("see messages/README.md.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
