import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "./routing";

/**
 * The `[locale]` route param, and the two things every page does with it.
 *
 * ── WHY `string` AND NOT `Locale` ───────────────────────────────────────
 *
 * Next generates its own type for each route's props (`.next/types/…`) and
 * checks our exports against it. In that generated type `params` is
 * `Promise<{ locale: string }>` — Next has no idea our segment is an enum.
 * Declaring `Promise<{ locale: Locale }>` is therefore *narrower than the
 * contract* and fails the build's validator: a function accepting only
 * `"en"` is not a valid handler for a route that may be called with any
 * string.
 *
 * So the param stays `string` at the boundary and is narrowed here, once.
 * This is not a formality — the middleware rewrites an unmatched `/foo` to
 * `/en/foo`, but a request can still reach a `[locale]` route with junk in
 * the segment, and `setRequestLocale` with junk resolves no catalogue.
 *
 * Both helpers `notFound()` on an unknown locale rather than falling back to
 * English: a URL like `/de/explore` that quietly served English would be a
 * soft 404, indexable and duplicated.
 */
export type LocaleParams = { locale: string };

/**
 * Validate and narrow, without touching request state. For
 * `generateMetadata`, which must pass an explicit `locale` to
 * `getTranslations` (it runs outside the render that `setRequestLocale`
 * configures).
 */
export async function localeOf(params: Promise<LocaleParams>): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return locale;
}

/**
 * Validate, narrow, and declare the locale for the rest of the render.
 *
 * ── CALL THIS IN EVERY PAGE, NOT JUST THE LAYOUT ────────────────────────
 *
 * `setRequestLocale` looks redundant when the layout already called it, but
 * a page that initialises no i18n of its own **gets no static prerender**:
 * the build still reports every route as generated, writes no HTML for that
 * one, and serves it on demand instead — which also drops its font
 * preloads. It was caught only by diffing the prerendered file set against
 * the route list, and it is silent otherwise.
 *
 * Wrapping it in this helper is half the point — reading the locale and
 * declaring it become one call, so the correct path is also the convenient
 * one. The other half is check 7 of `npm run check:i18n`, which fails the
 * build if any page or layout under `app/[locale]/` does not call this. A
 * convention alone would not have held; nothing about forgetting it is
 * visible.
 */
export async function enterLocale(params: Promise<LocaleParams>): Promise<Locale> {
  const locale = await localeOf(params);
  setRequestLocale(locale);
  return locale;
}
