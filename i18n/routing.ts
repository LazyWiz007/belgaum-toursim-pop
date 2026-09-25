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
 * When Kannada content is ready, Phase 2 is: add `"kn"` to `locales` here
 * and to `generateStaticParams` in `app/[locale]/layout.tsx`, and provide
 * `messages/kn.json`. English URLs never gain a prefix; Kannada gets
 * `/kn/*`. Until real Kannada content exists, a `/kn` tree would be 145
 * near-duplicate English pages claiming a Kannada site to search engines
 * — the reason the previous route-based attempt was reverted on 2026-09-23.
 *
 * `localeDetection: false` — no Accept-Language redirecting. A government
 * site should not guess; the visitor picks the language with the toggle.
 */
export const routing = defineRouting({
  locales: ["en"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
});
