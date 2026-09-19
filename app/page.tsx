import { HeroCarousel } from "@/components/hero/HeroCarousel";
import { TopExperiences } from "@/components/experiences/TopExperiences";
import { PlanYourTrip } from "@/components/plan/PlanYourTrip";
import { Heritage } from "@/components/heritage/Heritage";
import { EventsStories } from "@/components/events/EventsStories";
import { Publications } from "@/components/publications/Publications";

/**
 * The homepage is now just its sections — Nav and Ask Belagavi moved to
 * `app/layout.tsx` so they persist across navigation.
 */
export default function Home() {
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
