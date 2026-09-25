import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";
import { DESTINATIONS, taluks, talukSlug } from "@/content/destinations";
import { PLAN_ORDER } from "@/content/plan-pages";
import { EVENTS } from "@/content/events";
import { routing } from "@/i18n/routing";
import { localePath } from "@/lib/canonical";

/**
 * Every page on the site, in every locale.
 *
 * `lastModified` is deliberately omitted. `new Date()` would make the sitemap
 * churn on every build for content that has not changed — the same class of
 * mistake `lib/corpus.ts` goes to lengths to avoid. If a date is ever wanted
 * it should be a hand-bumped constant, not the clock.
 *
 * This file sits OUTSIDE `app/[locale]/` because a sitemap is not a page and
 * has no locale of its own: there is one sitemap listing all locales, not one
 * per locale. So it reads `routing.locales` directly rather than a route param.
 *
 * ⚠️ **Baked at BUILD time.** `NEXT_PUBLIC_SITE_URL` has to be set for the
 * build, not just the runtime, or every URL here points at localhost while the
 * site still looks fine. `next.config.ts` fails the build without it.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  /** Every path the site publishes, with how much it matters. */
  const paths: [string, number][] = [
    ["/", 1],
    ["/explore", 0.9],
    ["/explore/taluk", 0.6],
    ...taluks().map(
      (t) => [`/explore/taluk/${talukSlug(t.taluk)}`, 0.7] as [string, number],
    ),
    ...DESTINATIONS.map((d) => [`/explore/${d.slug}`, 0.6] as [string, number]),
    ["/plan", 0.7],
    ...PLAN_ORDER.map((slug) => [`/plan/${slug}`, 0.6] as [string, number]),
    ["/plan/itineraries/weekend", 0.5],
    ["/heritage", 0.6],
    ["/events", 0.6],
    ...EVENTS.filter((e) => e.kind === "event").map(
      (e) => [`/events/${e.slug}`, 0.5] as [string, number],
    ),
    ["/stories", 0.4],
    ["/about", 0.5],
  ];

  const multilingual = routing.locales.length > 1;

  return routing.locales.flatMap((locale) =>
    paths.map(([path, priority]) => ({
      url: `${SITE_URL}${localePath(locale, path)}`,
      priority,
      // Reciprocal hreflang: each entry lists every locale's version of the
      // same page, itself included. Omitted entirely at one locale, where a
      // set of one would be noise.
      ...(multilingual
        ? {
            alternates: {
              languages: Object.fromEntries(
                routing.locales.map((l) => [l, `${SITE_URL}${localePath(l, path)}`]),
              ),
            },
          }
        : {}),
    })),
  );
}
