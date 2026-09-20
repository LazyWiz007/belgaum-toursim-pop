/**
 * Machine-translates the site's English into Kannada, at build time.
 *
 *   npm run translate          # translate what has changed
 *   npm run translate -- --all # ignore the cache and redo everything
 *
 * ── WHY BUILD TIME AND NOT RUNTIME ──────────────────────────────────────
 *
 * Output is committed to `content/translations.kn.json` and served
 * statically. Translating per page view would cost per character on every
 * visit, add latency to every page, and leave the Kannada out of the HTML
 * so no search engine would ever see it. Doing it once means it is also
 * *reviewable*: a human can read the file and fix what is wrong, and the
 * fix survives.
 *
 * ── WHAT IS DELIBERATELY NOT TRANSLATED ─────────────────────────────────
 *
 * Proper nouns. Place names, taluk names, dynasties, people, the
 * department's own name. Machine translation mangles exactly these — it
 * will happily turn "Kittur Fort" into something that is not a place, and
 * a wrong place name on a tourism site is the one error that actually
 * misdirects somebody. They are substituted out before the call and
 * restored afterwards, so the translator never sees them.
 *
 * Transliterating those names into Kannada script is a separate job and a
 * human one. Until then they stay in Latin script inside Kannada text,
 * which is normal practice on Indian government sites.
 *
 * ── THIS IS MACHINE TRANSLATION ─────────────────────────────────────────
 *
 * Everything here is marked `machine: true` in the output, and the UI says
 * so. The department has professionally translated Kannada on
 * karnatakatourism.org/kn, so this is a stand-in until they supply theirs
 * — not a substitute for it. It needs a native read before launch.
 */

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";

const KEY = process.env.GOOGLE_MAPS_API_KEY;
const OUT = "content/translations.kn.json";
const ENDPOINT = "https://translation.googleapis.com/language/translate/v2";
const TARGET = "kn";
/** Google's own cap is 128 segments per request; stay well under it. */
const BATCH = 64;
const REDO = process.argv.includes("--all");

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

function mask(text, terms) {
  const found = [];
  let out = text;
  for (const term of terms) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g");
    out = out.replace(re, () => {
      found.push(term);
      // Digits only inside: nothing to translate, nothing to reorder.
      return `⁣${found.length - 1}⁣`;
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

async function main() {
  if (!KEY) {
    console.error("No GOOGLE_MAPS_API_KEY. Set it in .env.local.");
    process.exit(1);
  }

  const { DESTINATIONS, taluks } = await import("../content/destinations.ts");
  const { UI } = await import("../content/ui-strings.ts");
  const { PLAN_PAGES } = await import("../content/plan-pages.ts");
  const { STORY, GETTING_HERE } = await import("../content/about.ts");
  const { PUBLICATIONS } = await import("../content/publications.ts");
  const { EVENTS } = await import("../content/events.ts");

  const terms = protectedTerms(
    DESTINATIONS.map((d) => d.name),
    taluks().map((t) => t.taluk),
  );

  /** Everything worth translating, keyed so the site can look it up. */
  const jobs = new Map(); // key -> english
  const put = (key, en) => {
    if (en && en.trim()) jobs.set(key, en.trim());
  };

  for (const d of DESTINATIONS) {
    put(`dest.${d.slug}.summary`, d.summary);
    put(`dest.${d.slug}.history`, d.history);
  }
  for (const [k, v] of Object.entries(UI)) put(`ui.${k}`, v.en);
  for (const [slug, p] of Object.entries(PLAN_PAGES)) {
    put(`plan.${slug}.intro`, p.intro);
    put(`plan.${slug}.have`, p.have);
    p.confirm.forEach((c, i) => put(`plan.${slug}.confirm.${i}`, c));
  }
  STORY.forEach((s, i) => {
    put(`about.story.${i}.heading`, s.heading);
    put(`about.story.${i}.body`, s.body);
  });
  GETTING_HERE.forEach((g, i) => {
    put(`about.reach.${i}.mode`, g.mode);
    put(`about.reach.${i}.body`, g.body);
  });
  for (const p of PUBLICATIONS) {
    put(`pub.${p.slug}.title`, p.title);
    put(`pub.${p.slug}.blurb`, p.blurb);
    (p.contents ?? []).forEach((c, i) => put(`pub.${p.slug}.contents.${i}`, c));
  }
  for (const e of EVENTS) {
    put(`event.${e.slug}.title`, e.title);
    put(`event.${e.slug}.summary`, e.summary);
  }

  const prior = existsSync(OUT) ? JSON.parse(await readFile(OUT, "utf8")) : { strings: {} };
  const out = { machine: true, target: TARGET, translated: {}, strings: {} };

  // Only pay for what changed. The cache is keyed on a hash of the ENGLISH,
  // so editing a sentence re-translates that sentence and nothing else.
  const todo = [];
  for (const [key, en] of jobs) {
    const h = hash(en);
    const cached = prior.strings?.[key];
    if (!REDO && cached && cached.hash === h) {
      out.strings[key] = cached;
    } else {
      todo.push({ key, en, h });
    }
  }

  const chars = todo.reduce((s, t) => s + t.en.length, 0);
  console.log(`${jobs.size} strings total, ${todo.length} to translate (${chars} characters).`);
  if (prior.strings && Object.keys(prior.strings).length) {
    console.log(`${jobs.size - todo.length} reused from cache.`);
  }
  if (!todo.length) {
    console.log("Nothing to do.");
    return;
  }

  for (let i = 0; i < todo.length; i += BATCH) {
    const chunk = todo.slice(i, i + BATCH);
    const masked = chunk.map((c) => mask(c.en, terms));
    const translated = await translateBatch(masked.map((m) => m.masked));
    chunk.forEach((c, j) => {
      out.strings[c.key] = {
        hash: c.h,
        en: c.en,
        kn: unmask(translated[j], masked[j].found),
      };
    });
    process.stdout.write(`  ${Math.min(i + BATCH, todo.length)}/${todo.length}\r`);
  }
  console.log();

  await writeFile(OUT, `${JSON.stringify(out, null, 2)}\n`);
  console.log(`Wrote ${OUT} — ${Object.keys(out.strings).length} strings.`);
  console.log();
  console.log("This is MACHINE translation. Every string is marked as such and");
  console.log("the site says so. Proper nouns were held back from the translator");
  console.log("and remain in Latin script; transliterating them is a human job.");
  console.log("It needs a native Kannada read before launch.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
