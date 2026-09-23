import Link from "next/link";
import type { Metadata } from "next";
import { EVENTS, EVENTS_INTRO } from "@/content/events";
import { Frame } from "@/components/media/Frame";
import { PageIntro } from "@/components/site/PageIntro";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { VineDivider } from "@/components/ornament/Pattern";
import { alternates } from "@/app/siteMetadata";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Kittur Utsava and Kannada Rajyotsava in Belagavi district — what the Department of Tourism's list records, and what it does not.",
  alternates: alternates("/events"),
};

export default function EventsPage() {
  const events = EVENTS.filter((e) => e.kind === "event");

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <PageIntro
            eyebrow={EVENTS_INTRO.eyebrow}
            title={EVENTS_INTRO.title}
            titleItalic={EVENTS_INTRO.titleItalic}
            motif="mandala"
          >
            <p>
              The department&rsquo;s list names two district events. It gives dates
              for neither, so neither is stated here as fact.
            </p>
          </PageIntro>

          <ul className="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2">
            {events.map((e) => (
              <li key={e.slug}>
                <Link href={`/events/${e.slug}`} className="group block">
                  <div className="mask-arch relative aspect-[4/3] overflow-hidden">
                    <Frame
                      slug={e.media}
                      sizes="(max-width: 640px) 92vw, 46vw"
                      className="transition-transform duration-[900ms] group-hover:scale-[1.05]"
                    />
                  </div>
                  <p className="label mt-5 text-moss">
                    {e.date ? `${e.date.day} ${e.date.month}` : "Dates to be confirmed"}
                  </p>
                  <h2 className="mt-2.5 font-serif text-[1.75rem] font-medium text-forest transition-colors duration-500 group-hover:text-turmeric">
                    {e.title}
                  </h2>
                  <p className="mt-2 leading-relaxed text-charcoal/75">{e.summary}</p>
                  {e.dateNote && (
                    <p className="mt-2 text-[0.875rem] italic text-sandstone">{e.dateNote}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-20">
            <ToBeConfirmed
              items={[
                "Kittur Utsava 2026 dates and the full programme.",
                "The district's own Kannada Rajyotsava programme — 1 November is the statewide date, not a Belagavi schedule.",
                "Jatra and temple festival dates at the major pilgrimage sites, which draw far larger crowds than either of the above.",
                "Whether the department runs any other district events we should list.",
              ]}
            />
          </div>

          <VineDivider className="mt-24" />
        </div>
      </section>
    </main>
  );
}
