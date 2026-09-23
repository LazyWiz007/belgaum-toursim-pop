import Link from "next/link";
import type { Metadata } from "next";
import { FEATURED_ITINERARY } from "@/content/plan";
import { PageIntro } from "@/components/site/PageIntro";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { AskAbout } from "@/components/explore/AskAbout";
import { VineDivider } from "@/components/ornament/Pattern";
import { alternates } from "@/app/siteMetadata";

export const metadata: Metadata = {
  title: "Weekend in Belagavi",
  description:
    "A two-day route through Belagavi district — not yet published, because a printed itinerary needs opening hours the department's list does not record.",
  alternates: alternates("/plan/itineraries/weekend"),
};

/**
 * The homepage has always advertised this itinerary. `content/plan.ts` is
 * explicit that the day-by-day routing was never sourced — the places are in
 * the department's list, the route between them is not.
 *
 * So the page exists (the link is no longer broken) and says exactly that,
 * rather than printing a plausible two-day plan under the state government's
 * name. The assistant can build a real one against a real starting point.
 */
export default function WeekendItineraryPage() {
  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <PageIntro
            eyebrow={FEATURED_ITINERARY.eyebrow}
            title="Weekend in"
            titleItalic="Belagavi"
            breadcrumb={{ label: "Suggested Itineraries", href: "/plan/itineraries" }}
            motif="vine"
          >
            <p>{FEATURED_ITINERARY.summary}</p>
          </PageIntro>

          <p className="mt-14 max-w-2xl font-serif text-[1.25rem] leading-relaxed text-charcoal sm:text-[1.4rem]">
            This route is not published yet. The places in it are all in the
            department&rsquo;s 2024 list — but the order, the drive times and the
            hours they keep are not, and a weekend plan is only useful if all
            three are right.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <AskAbout
              name="a weekend in Belagavi district"
              taluk={null}
              label="Plan a weekend with the assistant"
              on="light"
            />
            <Link href="/explore" className="group inline-flex min-h-[44px] items-center gap-2.5">
              <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                Browse every place
              </span>
              <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
                <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </Link>
          </div>

          <div className="mt-16">
            <ToBeConfirmed
              items={[
                "Opening hours for the sites on this route — the single blocker.",
                "Whether the department has an approved two-day route it would rather we publish.",
                "Darshan timings at Saundatti Yellamma, which shape the whole of day two.",
              ]}
            />
          </div>

          <VineDivider className="mt-24" />
        </div>
      </section>
    </main>
  );
}
