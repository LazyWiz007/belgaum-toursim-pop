import { defineRouting } from "next-intl/routing";

/**
 * The routing half of next-intl.
 *
 * ── ONE LOCALE, DELIBERATELY ────────────────────────────────────────────
 *
 * Only `en` is listed today, so the build generates exactly the URLs it
 * always has — `localePrefix: "as-needed"` means the default locale never
 * gets a prefix, `/explore` stays `/explore`. Nothing visible changes.
 *
 * Adding `"kn"` to `locales` is the ENTIRE switch — `generateStaticParams`
 * already maps over this array, and the fonts, locale-aware links, language
 * toggle, hreflang, canonicals and sitemap loop are all built and inert.
 * English URLs never gain a prefix; Kannada gets `/kn/*`.
 *
 * What gates it is the Kannada itself: `messages/kn.json` must be complete
 * (`check:i18n` check 4 enforces that for a live locale) and **read by a fluent
 * speaker first**. `npm run translate` drafts it with Claude; a machine draft
 * on a Karnataka government site, in the state's own language, is worse than
 * English.
 *
 * ── A RULE THAT WAS REVERSED, SO IT IS NOT RE-DERIVED ───────────────────
 *
 * The 2026-09-23 attempt was reverted partly because a `/kn` tree whose bodies
 * were English would be near-duplicate pages claiming a Kannada site. On
 * 2026-09-26 the user overruled that: everything the site itself authors is
 * translated, and the department's 111 destination descriptions stay English
 * until they supply their source document, with `EnglishContentNotice` saying
 * so on the pages that carry them. Partial is accepted deliberately.
 *
 * `localeDetection: false` — no Accept-Language redirecting. A government
 * site should not guess; the visitor picks the language with the toggle.
 */
export const routing = defineRouting({
  locales: ["en", "kn"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
});
