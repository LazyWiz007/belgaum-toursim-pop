import { setRequestLocale } from "next-intl/server";
import { HeroCarousel } from "@/components/hero/HeroCarousel";
import { TopExperiences } from "@/components/experiences/TopExperiences";
import { PlanYourTrip } from "@/components/plan/PlanYourTrip";
import { Heritage } from "@/components/heritage/Heritage";
import { EventsStories } from "@/components/events/EventsStories";
import { Publications } from "@/components/publications/Publications";

/**
 * The homepage is now just its sections — Nav and Ask Belagavi moved to
 * the layout so they persist across navigation.
 *
 * `setRequestLocale` looks redundant here — the layout already calls it —
 * but a page that initialises no i18n of its own does not get a static
 * prerender at all: the build silently skips writing its HTML and it is
 * served as an on-demand render instead (caught by diffing the prerendered
 * file set against the route list). Every other page calls translations
 * directly and prerenders fine, so these three match them.
 */
export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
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
