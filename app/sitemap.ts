import type { MetadataRoute } from "next";
import { DESTINATIONS, taluks, talukSlug } from "@/content/destinations";
import { PLAN_ORDER } from "@/content/plan-pages";
import { EVENTS } from "@/content/events";

/**
 * Every page on the site.
 *
 * `lastModified` is deliberately omitted. `new Date()` would make the sitemap
 * churn on every build for content that has not changed — the same class of
 * mistake `lib/corpus.ts` goes to lengths to avoid. If a date is ever wanted
 * it should be a hand-bumped constant, not the clock.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const url = (path: string) => `${base}${path}`;

  return [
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
}
