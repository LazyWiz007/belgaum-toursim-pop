import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { routing } from "@/i18n/routing";

/**
 * A page's canonical URL, and its equivalents in the other locales.
 *
 * ── WHY THIS IS NOT JUST `{ canonical: "/explore" }` ────────────────────
 *
 * Because `localePrefix: "as-needed"` means a path and a locale together name
 * a page, and a bare path silently means "the default locale". Every page used
 * to hardcode its own canonical, so the day `kn` is added to
 * `routing.locales`, all 145 Kannada pages would have emitted a canonical
 * pointing at the ENGLISH URL — telling Google the Kannada page is a duplicate
 * that should not be indexed, which is the precise opposite of the reason for
 * publishing it. That is not hypothetical: it is the bug the first attempt at
 * `/kn` routes had to fix (commit 3881181).
 *
 * `alternates.languages` is the other half. Search engines want reciprocal
 * hreflang — each version pointing at every version, itself included — and
 * `x-default` naming the one to serve when no language matches. With a single
 * locale there is nothing to declare and this emits only the canonical, so it
 * is inert today and complete the moment a second locale exists.
 *
 * Usage, in `generateMetadata`:
 *
 *     alternates: alternates(locale, `/explore/${d.slug}`),
 */
export function localePath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path;
  return locale === routing.defaultLocale ? clean || "/" : `/${locale}${clean}`;
}

export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  const canonical = localePath(locale, path);

  // One locale: no alternates to declare, and an hreflang set of one would be
  // noise. Everything below switches on in Phase 2 with no code change here.
  if (routing.locales.length < 2) return { canonical };

  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = localePath(l, path);
  languages["x-default"] = localePath(routing.defaultLocale, path);

  return { canonical, languages };
}
