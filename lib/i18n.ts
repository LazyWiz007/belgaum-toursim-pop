import { UI, type Lang } from "@/content/ui-strings";

/**
 * Server-side translation lookup.
 *
 * ── WHY THIS IS NOT A HOOK ──────────────────────────────────────────────
 *
 * `components/site/LanguageProvider.tsx` is a client context and switches the
 * chrome only. It cannot translate page content, because page content is
 * rendered by server components: to swap it in the browser every one of them
 * would have to become a client component, and that would ship the media
 * manifest — including its inline blur data URIs — to every visitor. The
 * whole reason `<Frame>` is a server component is to stop exactly that.
 *
 * So the language is a ROUTE fact, resolved on the server at build time.
 * Nothing in this module runs in the browser, and `lang` reaches components
 * as a prop — React has no server-side context to carry it.
 *
 * ── STRINGS ARE KEYED ON THEIR OWN ENGLISH ──────────────────────────────
 *
 * `t("Browse by taluk")`, not `t("explore.talukHeading")`.
 *
 * ~230 strings are written inline across 24 component files. Inventing a key
 * for each one means naming them, relocating them, and keeping two files in
 * step forever. Keying on the source text means the call site still reads as
 * the sentence it renders, `scripts/translate.mjs` can find every string by
 * scanning for `t("…")` so the catalogue cannot drift from the code, and a
 * missing translation falls back to the key — which is already the correct
 * English. The pipeline caches on a hash of the English either way, so
 * editing a sentence re-translates that sentence and nothing else.
 *
 * ── THREE LOOKUPS, THREE SOURCES ────────────────────────────────────────
 *
 *  `ui(key)`  — `content/ui-strings.ts`. Hand-written, reviewed Kannada for
 *               navigation and anything worth getting exactly right. Always
 *               wins over machine output.
 *  `t(text)`  — interface strings scanned out of the components.
 *  `s(key,…)` — the department's prose, by its structured key.
 *
 * Every one of them falls back to English rather than to a blank or a raw
 * key. A half-translated page in the reader's own language is survivable; a
 * page with `plan.intro` printed on it is not.
 */

export type { Lang };

/** The locales this site prerenders. English is the source language. */
export const LOCALES = ["en", "kn"] as const;
export const DEFAULT_LOCALE: Lang = "en";

export function isLang(v: unknown): v is Lang {
  return v === "en" || v === "kn";
}

/** `/explore` in English, `/kn/explore` in Kannada. English has no prefix. */
export function localePath(lang: Lang, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return lang === "en" ? clean : `/kn${clean === "/" ? "" : clean}`;
}

/** The same page in the other language, given a current pathname. */
export function swapLocale(lang: Lang, pathname: string): string {
  const bare = pathname.replace(/^\/kn(?=\/|$)/, "") || "/";
  return localePath(lang === "en" ? "kn" : "en", bare);
}

type Entry = { hash: string; en: string; kn: string };
type MachineFile = { machine: boolean; target: string; strings: Record<string, Entry> };

/**
 * The generated catalogue, committed EMPTY rather than left absent.
 *
 * `npm run translate` produces the real thing and needs a Google API key. A
 * fresh clone, or CI without one, must still build — so the file always
 * exists and starts out with no strings in it. Every lookup then falls
 * through to English and the site is simply not translated, which is the
 * right degradation and a great deal better than a build that dies on a
 * missing artefact, or a `require()` in a try/catch pretending to be one.
 */
import catalogue from "@/content/translations.kn.json";

const machine = catalogue as MachineFile;

/** True when the Kannada on screen came from a machine and needs saying so. */
export function isMachineTranslated(lang: Lang): boolean {
  return lang !== "en" && machine.machine === true;
}

export type Dictionary = {
  lang: Lang;
  /** Hand-written chrome, by its dotted key in `content/ui-strings.ts`. */
  ui: (key: string) => string;
  /** An interface string, keyed on its own English. */
  t: (english: string) => string;
  /** The department's prose, by its structured key. */
  s: (key: string, english: string) => string;
};

export function getDictionary(lang: Lang): Dictionary {
  const lookup = (key: string): string | undefined =>
    lang === "en" ? undefined : machine.strings?.[key]?.kn || undefined;

  return {
    lang,

    ui(key) {
      const entry = UI[key];
      if (entry) return entry[lang] || entry.en;
      // Not in the hand-written table — fall through rather than print the key.
      return lookup(key) ?? key;
    },

    // The key IS the English, so the fallback is already right.
    t: (english) => lookup(english) ?? english,

    s: (key, english) => lookup(key) ?? english,
  };
}
