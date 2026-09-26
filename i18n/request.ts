import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

/**
 * Resolves which message catalogue a render uses.
 *
 * The locale is a ROUTE fact: it comes from the `[locale]` URL segment
 * (validated by the middleware), not from a cookie or the browser. With
 * one locale every render resolves to `en`; the `hasLocale` guard is for
 * the dynamic-render case (an unmatched path reaching a `[locale]` route
 * with junk in the segment), where falling back to English is safer than
 * throwing — the result is a 404 page either way.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
