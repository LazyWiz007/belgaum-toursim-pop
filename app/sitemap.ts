import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";
import { DESTINATIONS, taluks, talukSlug } from "@/content/destinations";
import { PLAN_ORDER } from "@/content/plan-pages";
import { EVENTS } from "@/content/events";

/**
 * Every page on the site, in both languages.
 *
 * `lastModified` is deliberately omitted. `new Date()` would make the sitemap
 * churn on every build for content that has not changed — the same class of
 * mistake `lib/corpus.ts` goes to lengths to avoid. If a date is ever wanted
 * it should be a hand-bumped constant, not the clock.
 *
 * Each entry carries `alternates.languages` as well as appearing twice. The
 * duplicate URLs are what gets the Kannada pages crawled at all; the
 * alternates are what stops the pair being read as duplicate content, and
 * they have to agree with the `<link rel="alternate">` tags the pages
 * themselves emit — see `app/siteMetadata.ts`.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL;
  const url = (path: string) => `${base}${path}`;

  const english: MetadataRoute.Sitemap = [
    { url: url("/"), priority: 1 },
    { url: url("/explore"), priority: 0.9 },
    { url: url("/explore/taluk"), priority: 0.6 },
    ...taluks().map((t) => ({
      url: url(`/explore/taluk/${talukSlug(t.taluk)}`),
      priority: 0.7,
    })),
    ...DESTINATIONS.map((d) => ({ url: url(`/explore/${d.slug}`), priority: 0.6 })),
    { url: url("/plan"), priority: 0.7 },
    ...PLAN_ORDER.map((slug) => ({ url: url(`/plan/${slug}`), priority: 0.6 })),
    { url: url("/plan/itineraries/weekend"), priority: 0.5 },
    { url: url("/heritage"), priority: 0.6 },
    { url: url("/events"), priority: 0.6 },
    ...EVENTS.filter((e) => e.kind === "event").map((e) => ({
      url: url(`/events/${e.slug}`),
      priority: 0.5,
    })),
    { url: url("/stories"), priority: 0.4 },
    { url: url("/about"), priority: 0.5 },
  ];

  /** `/explore` → `/kn/explore`, at a notch lower priority than the source. */
  const knPath = (u: string) => {
    const path = u.slice(base.length) || "/";
    return path === "/" ? `${base}/kn` : `${base}/kn${path}`;
  };

  return english.flatMap((entry) => {
    const languages = { en: entry.url, kn: knPath(entry.url) };
    return [
      { ...entry, alternates: { languages } },
      {
        ...entry,
        url: knPath(entry.url),
        priority: Math.max(0.1, (entry.priority ?? 0.5) - 0.1),
        alternates: { languages },
      },
    ];
  });
}
