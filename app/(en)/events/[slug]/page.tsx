import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { EVENTS } from "@/content/events";
import { Frame } from "@/components/media/Frame";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { VineDivider } from "@/components/ornament/Pattern";
import { ogImage } from "@/lib/og";
import { alternates } from "@/app/siteMetadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return EVENTS.filter((e) => e.kind === "event").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const e = EVENTS.find((x) => x.slug === slug);
  if (!e) return {};
  return {
    title: e.title,
    description: e.summary,
    alternates: alternates(`/events/${e.slug}`),
    openGraph: { images: [{ url: ogImage(e.media) }] },
  };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = EVENTS.find((x) => x.slug === slug);
  if (!e || e.kind !== "event") notFound();

  return (
    <main>
      <section className="relative isolate overflow-hidden bg-forest">
        <div className="absolute inset-0 [&>picture]:block [&>picture]:h-full [&>picture]:w-full">
          <Frame slug={e.media} sizes="100vw" priority />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(14,34,25,0.92) 0%, rgba(14,34,25,0.6) 45%, rgba(14,34,25,0.35) 100%)",
          }}
        />
        <div className="relative mx-auto max-w-[1600px] px-4 pb-16 pt-40 sm:px-8 sm:pb-20 sm:pt-48">
          <p className="label text-warm">
            {e.date ? `${e.date.day} ${e.date.month}` : "Dates to be confirmed"}
          </p>
          <h1
            className="mt-4 max-w-4xl font-serif font-medium leading-[1.04] text-ivory"
            style={{ fontSize: "clamp(2.75rem, 7vw, 5rem)", textShadow: "0 2px 28px rgba(10,24,17,0.75)" }}
          >
            {e.title}
          </h1>
        </div>
      </section>

      <section className="bg-ivory">
        <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-8 sm:py-24">
          <nav aria-label="Breadcrumb" className="label text-moss">
            <Link href="/events" className="transition-colors hover:text-turmeric">
              Events
            </Link>
          </nav>

          <p className="mt-12 max-w-[34ch] font-serif text-[1.25rem] leading-[1.65] text-charcoal sm:text-[1.6rem]">
            {e.summary}
          </p>

          {e.dateNote && (
            <p className="mt-6 max-w-xl border-l-2 border-sandstone/50 pl-5 leading-relaxed text-moss">
              {e.dateNote}.{" "}
              {e.date
                ? "We have not published a district programme because the list does not contain one."
                : "We have not guessed a date. A wrong festival date sends someone on a long drive for nothing."}
            </p>
          )}

          <p className="mt-8 max-w-xl text-[0.8125rem] leading-relaxed text-charcoal/50">
            Source: Department of Tourism, Belagavi District — List of Tourist
            Places, January to December 2024.
          </p>

          <div className="mt-16">
            <ToBeConfirmed
              items={[
                e.todo ?? "Dates and programme for the coming year.",
                "Where the events are centred, and whether there is a published schedule.",
                "Any travel or accommodation advice the department issues around them.",
              ]}
            />
          </div>

          <VineDivider className="mt-24" />
        </div>
      </section>
    </main>
  );
}
