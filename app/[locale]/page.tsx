import { HeroCarousel } from "@/components/hero/HeroCarousel";
import { TopExperiences } from "@/components/experiences/TopExperiences";
import { PlanYourTrip } from "@/components/plan/PlanYourTrip";
import { Heritage } from "@/components/heritage/Heritage";
import { EventsStories } from "@/components/events/EventsStories";
import { Publications } from "@/components/publications/Publications";
import { enterLocale, type LocaleParams } from "@/i18n/params";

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
      <EventsStories />
      <Publications />
    </main>
  );
}
