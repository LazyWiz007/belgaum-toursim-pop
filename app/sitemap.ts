import type { MetadataRoute } from "next";
import type { Locale } from "next-intl";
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
type Page = { path: string; priority: number };

export default function sitemap(): MetadataRoute.Sitemap {
  /** Every path the site publishes, with how much it matters. */
  const pages: Page[] = [
    { path: "/", priority: 1 },
    { path: "/explore", priority: 0.9 },
    { path: "/explore/taluk", priority: 0.6 },
    ...taluks().map((t) => ({ path: `/explore/taluk/${talukSlug(t.taluk)}`, priority: 0.7 })),
    ...DESTINATIONS.map((d) => ({ path: `/explore/${d.slug}`, priority: 0.6 })),
    { path: "/plan", priority: 0.7 },
    ...PLAN_ORDER.map((slug) => ({ path: `/plan/${slug}`, priority: 0.6 })),
    { path: "/plan/itineraries/weekend", priority: 0.5 },
    { path: "/heritage", priority: 0.6 },
    { path: "/events", priority: 0.6 },
    ...EVENTS.filter((e) => e.kind === "event").map((e) => ({
      path: `/events/${e.slug}`,
      priority: 0.5,
    })),
    { path: "/stories", priority: 0.4 },
    { path: "/about", priority: 0.5 },
  ];

  const url = (locale: Locale, path: string) => `${SITE_URL}${localePath(locale, path)}`;

  // Reciprocal hreflang: each entry lists every locale's version of the same
  // page, itself included. Omitted entirely at one locale, where a set of one
  // would be noise.
  const languagesFor =
    routing.locales.length > 1
      ? (path: string) => ({
          languages: Object.fromEntries(routing.locales.map((l) => [l, url(l, path)])),
        })
      : () => undefined;

  return routing.locales.flatMap((locale) =>
    pages.map(({ path, priority }) => ({
      url: url(locale, path),
      priority,
      alternates: languagesFor(path),
    })),
  );
}
