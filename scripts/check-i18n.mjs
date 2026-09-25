/**
 * Guards the message catalogue. `npm run check:i18n`
 *
 * Three of these failures are invisible at runtime — a missing key renders as
 * the key itself, or as nothing — and one has already happened silently:
 * `i18n/global.d.ts` had unresolvable imports for a day, `skipLibCheck: true`
 * suppressed the error, and `tsc` reported success while checking no key at
 * all. This script does not use the type system, so it cannot be defeated the
 * same way.
 *
 * Checks:
 *   1. every `t(...)` / `t.rich(...)` key in the tree resolves in en.json
 *   2. every string in en.json is referenced by something
 *   3. `CATEGORIES[].label` matches `categories.<id>` — they are two sources
 *      for one label on purpose (see content/destinations.ts) and must agree
 *   4. locale files hold no key that en.json does not, and (once a locale is
 *      live in routing.locales) no fewer
 *   5. every namespace a client component uses is passed to
 *      NextIntlClientProvider — a missed one is a runtime throw, not a blank
 *   6. `scripts/lib/message-tree.mjs` round-trips en.json, so
 *      `npm run translate` cannot write a deformed catalogue
 *   7. every page and layout under `app/[locale]/` calls `enterLocale`, or it
 *      silently loses its static prerender
 */

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { flattenMessages, flattenStrings, nest } from "./lib/message-tree.mjs";

const ROOT = process.cwd();
const EN = path.join(ROOT, "messages/en.json");

const en = JSON.parse(readFileSync(EN, "utf8"));
const problems = [];
const fail = (msg) => problems.push(msg);

/* ── the tree ─────────────────────────────────────────────────────────── */

const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".git" || e.name.startsWith(".next")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx?$/.test(e.name)) files.push(p);
  }
})(ROOT);

const rel = (f) => path.relative(ROOT, f);

/**
 * The message at a dotted key, or undefined.
 *
 * An array counts: a list is a message, read with `t.raw()` — the Plan pages'
 * `confirm` bullets, the heritage script lines. Only a branch object is not a
 * message you can ask for.
 */
const lookup = (dotted) => {
  let node = en;
  for (const part of dotted.split(".")) {
    if (node === null || typeof node !== "object" || !(part in node)) return undefined;
    node = node[part];
  }
  return typeof node === "string" || Array.isArray(node) ? node : undefined;
};

/* ── 1 + 2: keys used vs keys defined ─────────────────────────────────── */

const used = new Set();
let callSites = 0;

for (const f of files) {
  const src = readFileSync(f, "utf8");
  if (!/\bt[A-Za-z]*(?:\.rich|\.raw|\.markup)?\s*\(\s*"/.test(src)) continue;

  /*
   * A translator's namespace, per variable name.
   *
   * One name can be declared twice in a file with different namespaces —
   * the layout has a `meta`-scoped `t` in `generateMetadata` and a root `t`
   * in the component — so this collects a SET per name and a key counts as
   * valid if it resolves under any of them. Erring that way can only ever
   * miss a mistake; the alternative produces false failures, and a guard
   * that cries wolf gets deleted.
   */
  const decls = new Map();
  const add = (name, ns) => {
    if (!decls.has(name)) decls.set(name, new Set());
    decls.get(name).add(ns);
  };

  const re =
    /(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\s*(?:<\s*([^>]*?)\s*>)?\s*\(\s*(?:"([^"]*)"|\{[^}]*?namespace:\s*"([^"]*)"|\))/g;
  let m;
  while ((m = re.exec(src))) {
    const [, name, typeArg, strArg, optArg] = m;
    // `getTranslations<never>()` is the ROOT translator: full dotted keys.
    add(name, typeArg === "never" ? "" : (strArg ?? optArg ?? ""));
  }

  // A translator can also arrive as a parameter — `buildSearchIndex(t)`.
  // Those always take full dotted keys, so treat them as root.
  for (const p of src.matchAll(/\b([A-Za-z_$][\w$]*)\s*:\s*Translator\b/g)) add(p[1], "");

  for (const [name, namespaces] of decls) {
    const callRe = new RegExp(`\\b${name}(?:\\.rich|\\.raw|\\.markup)?\\s*\\(\\s*"([^"]+)"`, "g");
    let c;
    while ((c = callRe.exec(src))) {
      callSites++;
      const candidates = [...namespaces].map((ns) => (ns ? `${ns}.${c[1]}` : c[1]));
      const hit = candidates.find((k) => lookup(k) !== undefined);
      if (hit) {
        used.add(hit);
      } else {
        const line = src.slice(0, c.index).split("\n").length;
        fail(`${rel(f)}:${line} — key not in en.json: ${candidates.join(" / ")}`);
      }
    }
  }
}

/*
 * Orphans, checked leniently on purpose.
 *
 * Plenty of keys are reached through a variable — `t(c.id)` for the four
 * categories, `t(LABEL[step])` in TextSize, `SUGGESTIONS.map` in Ask — or
 * through a template literal, as `p(`${slug}.intro`)` does for all five Plan
 * pages. Demanding a literal `t("…")` call would flag working code, so a key
 * counts as referenced if it turns up either quoted or as a template-literal
 * tail. Weak, but with no false positives, and enough to catch a string left
 * behind after the component that rendered it was deleted.
 */
const blob = files.map((f) => readFileSync(f, "utf8")).join("\n");
const defined = flattenMessages(en);
const orphans = defined.filter((full) => {
  if (used.has(full)) return false;
  const parts = full.split(".");
  const last = parts[parts.length - 1];
  // `p(`${slug}.have`)` / `t(`planPages.${slug}.intro`)`
  if (blob.includes(`.${last}\``) || blob.includes(`\`${last}\``)) return false;
  for (let i = 1; i <= parts.length - 1; i++) {
    if (blob.includes(`"${parts.slice(i).join(".")}"`)) return false;
  }
  return !blob.includes(`"${full}"`);
});
for (const o of orphans) fail(`en.json defines a string nothing references: ${o}`);

/* ── 3: the CATEGORIES duplication must agree ─────────────────────────── */

const destSrc = readFileSync(path.join(ROOT, "content/destinations.ts"), "utf8");
const catBlock = destSrc.slice(destSrc.indexOf("export const CATEGORIES"));
const catRe = /\{\s*id:\s*"([^"]+)",\s*label:\s*"([^"]+)"/g;
let cm;
let catCount = 0;
while ((cm = catRe.exec(catBlock.slice(0, catBlock.indexOf("];"))))) {
  catCount++;
  const [, id, label] = cm;
  const fromCatalogue = lookup(`categories.${id}`);
  if (fromCatalogue === undefined) {
    fail(`CATEGORIES has "${id}" but en.json has no categories.${id}`);
  } else if (fromCatalogue !== label) {
    fail(
      `categories.${id} drifted from CATEGORIES: ` +
        `en.json "${fromCatalogue}" vs destinations.ts "${label}"`,
    );
  }
}
if (!catCount) fail("could not parse CATEGORIES out of content/destinations.ts");

/*
 * …and so must the media alt text.
 *
 * Same shape of problem: `scripts/prepare-media.mjs` writes an `alt` for every
 * asset into `content/media.generated.ts`, and that file cannot be regenerated
 * without the 1.1 GB `photos/` directory, which is not in the repo. So the
 * catalogue is what renders and the manifest value is the fallback — and the
 * two must not drift apart silently. Only the 27 described assets are checked;
 * the other 100 carry a generated template that no call site ever renders.
 */
const mediaSrc = readFileSync(path.join(ROOT, "content/media.generated.ts"), "utf8");
const mediaAlt = {};
for (const m of mediaSrc.matchAll(/slug:\s*"([^"]+)"[\s\S]*?alt:\s*"((?:[^"\\]|\\.)*)"/g)) {
  mediaAlt[m[1]] = m[2].replace(/\\"/g, '"');
}
const described = Object.entries(mediaAlt).filter(
  ([, a]) => !a.includes("photograph from the Department"),
);
if (described.length === 0) fail("could not parse any alt text out of content/media.generated.ts");
for (const [slug, alt] of described) {
  const fromCatalogue = lookup(`mediaAlt.${slug}`);
  if (fromCatalogue === undefined) {
    fail(`media asset "${slug}" has described alt text but en.json has no mediaAlt.${slug}`);
  } else if (fromCatalogue !== alt) {
    fail(
      `mediaAlt.${slug} drifted from the media manifest:\n` +
        `      en.json   "${fromCatalogue}"\n` +
        `      generated "${alt}"`,
    );
  }
}

/* ── 4: other locale files ────────────────────────────────────────────── */

const routingSrc = readFileSync(path.join(ROOT, "i18n/routing.ts"), "utf8");
const liveLocales = [
  ...routingSrc.matchAll(/locales:\s*\[([^\]]*)\]/g),
].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));

for (const file of readdirSync(path.join(ROOT, "messages"))) {
  if (!file.endsWith(".json") || file === "en.json" || file.startsWith(".")) continue;
  const locale = file.replace(/\.partial\.json$|\.json$/, "");
  const keys = flattenMessages(JSON.parse(readFileSync(path.join(ROOT, "messages", file), "utf8")));
  const unknown = keys.filter((k) => lookup(k) === undefined);
  for (const k of unknown) fail(`messages/${file} has a key en.json does not: ${k}`);

  const live = liveLocales.includes(locale) && !file.includes(".partial.");
  if (live) {
    const missing = defined.filter((k) => !keys.includes(k));
    for (const k of missing) fail(`messages/${file} is live but missing: ${k}`);
  } else {
    const pct = ((keys.length / defined.length) * 100).toFixed(0);
    console.log(
      `messages/${file}: ${keys.length}/${defined.length} strings (${pct}%) — ` +
        `not in routing.locales, nothing loads it`,
    );
  }
}

/* ── 5: the client provider must carry every client namespace ─────────── */

const nsFile = path.join(ROOT, "i18n/client-namespaces.ts");
const nsSrc = readFileSync(nsFile, "utf8");
const listMatch = nsSrc.match(/CLIENT_NAMESPACES\s*=\s*\[([\s\S]*?)\]/);
if (listMatch) {
  const picked = new Set([...listMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
  for (const ns of picked) {
    if (!(ns in en)) fail(`CLIENT_NAMESPACES lists "${ns}", which en.json does not define`);
  }
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    if (!/^\s*["']use client["']/m.test(src)) continue;
    for (const m of src.matchAll(/useTranslations\s*\(\s*"([^"]+)"/g)) {
      const ns = m[1].split(".")[0];
      if (!picked.has(ns)) {
        fail(
          `${rel(f)} is a client component using the "${ns}" namespace, which ` +
            `CLIENT_NAMESPACES omits — NextIntlClientProvider will not pass it ` +
            `and useTranslations("${ns}") throws at runtime`,
        );
      }
    }
  }
} else {
  fail("could not read CLIENT_NAMESPACES out of i18n/client-namespaces.ts");
}

/* ── 6: the translation script must not deform the catalogue ──────────── */

/*
 * `npm run translate` flattens en.json, translates each string, and rebuilds
 * the tree. If that round trip is not lossless the draft is silently deformed,
 * and the way it broke first was lists: rebuilt as `{"0": …, "1": …}` instead
 * of arrays, which makes `t.raw()` hand a component an object and `.map()`
 * throw. Nothing caught it, because the script has never been able to run —
 * Cloud Translation is not enabled on the key. So assert the round trip here,
 * where it costs nothing.
 */
const rebuilt = nest(flattenStrings(en), en);
if (JSON.stringify(rebuilt) !== JSON.stringify(en)) {
  fail(
    "scripts/lib/message-tree.mjs does not round-trip en.json — " +
      "`npm run translate` would write a deformed catalogue",
  );
}

/* ── 7: every page must declare its locale ────────────────────────────── */

/*
 * A page that initialises no i18n does not get a static prerender. The build
 * still reports it generated, writes no HTML for it, serves it on demand, and
 * drops its font preloads — and nothing anywhere says so. It was caught once
 * by diffing the prerendered file set against the route list, which is not a
 * thing anyone remembers to do.
 *
 * `enterLocale` (i18n/params.ts) is the one call that validates the segment and
 * calls `setRequestLocale`, so requiring it in every route file makes the trap
 * impossible to re-enter by omission.
 */
const LOCALE_OPT_OUT = {
  // `not-found.tsx` receives no params, so there is no locale to declare. Its
  // body renders inside the layout's request context.
  "app/[locale]/not-found.tsx": "receives no params",
  // Exists only to call notFound() so the styled 404 renders; it emits no HTML
  // of its own to prerender.
  "app/[locale]/[...rest]/page.tsx": "calls notFound() and nothing else",
};

for (const f of files) {
  const r = rel(f);
  if (!r.startsWith("app/[locale]/")) continue;
  const base = path.basename(r);
  if (base !== "page.tsx" && base !== "layout.tsx" && base !== "not-found.tsx") continue;
  if (r in LOCALE_OPT_OUT) continue;
  if (!/\benterLocale\s*\(/.test(readFileSync(f, "utf8"))) {
    fail(
      `${r} does not call enterLocale — it will silently lose its static ` +
        `prerender while the build still reports it generated ` +
        `(add it, or opt out in LOCALE_OPT_OUT with a reason)`,
    );
  }
}

/* ── report ───────────────────────────────────────────────────────────── */

console.log(
  `${defined.length} strings in en.json, ${callSites} call sites, ` +
    `${used.size} distinct keys referenced.`,
);

if (problems.length) {
  console.error(`\nFAIL — ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log("PASS — catalogue, categories and locale files all agree.");
