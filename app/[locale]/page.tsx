import type { Metadata } from "next";
import { HeroCarousel } from "@/components/hero/HeroCarousel";
import { TopExperiences } from "@/components/experiences/TopExperiences";
import { PlanYourTrip } from "@/components/plan/PlanYourTrip";
import { Heritage } from "@/components/heritage/Heritage";
import { EventsStories } from "@/components/events/EventsStories";
import { Publications } from "@/components/publications/Publications";
import { VideoCarousel } from "@/components/video/VideoCarousel";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";

/*
 * Title and description come from the layout's `meta` namespace — the homepage
 * is the one page that wants the site's own name unmodified, not "X · Belagavi
 * Tourism". Only the canonical is set here, and it had been missing entirely:
 * the most linked page on the site was the one page not declaring which URL it
 * is.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  return { alternates: alternates(locale, "/") };
}

/**
 * The homepage is now just its sections — Nav and Ask Belagavi moved to
 * the layout so they persist across navigation.
 *
 * `enterLocale` looks redundant here — this page renders no text of its own
 * and the layout has already declared the locale — but a page that
 * initialises no i18n at all does not get a static prerender: the build
 * silently skips writing its HTML and serves it on demand instead, which
 * also drops its font preloads. It reports "generated" either way; it was
 * caught only by diffing the prerendered file set against the route list.
 * See `i18n/params.ts`.
 */
export default async function Home({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);
  return (
    <main>
      <HeroCarousel />
      <TopExperiences />
      <PlanYourTrip />
      <Heritage />
      {/* Straight after Heritage: the films are the district's history and
          landscape on screen, so they read as a continuation of "a meeting
          point of empires" rather than as an appendix after the footer
          links. */}
      <VideoCarousel />
      <EventsStories />
      <Publications />
    </main>
  );
}
