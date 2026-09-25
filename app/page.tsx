import { HeroCarousel } from "@/components/hero/HeroCarousel";
import { TopExperiences } from "@/components/experiences/TopExperiences";
import { PlanYourTrip } from "@/components/plan/PlanYourTrip";
import { Heritage } from "@/components/heritage/Heritage";
import { EventsStories } from "@/components/events/EventsStories";
import { Publications } from "@/components/publications/Publications";
import { VideoCarousel } from "@/components/video/VideoCarousel";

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
