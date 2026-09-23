import Link from "next/link";
import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { VineDivider } from "@/components/ornament/Pattern";
import { alternates } from "@/app/siteMetadata";

export const metadata: Metadata = {
  title: "Stories",
  description:
    "Writing from Belagavi district — an editorial section that has not been commissioned yet.",
  alternates: alternates("/stories"),
};

/**
 * `content/events.ts` marks the Travel Stories card `sourced: false` with the
 * note "Editorial slot — no stories written yet." This page says that, rather
 * than filling the section with invented travel writing under the state
 * government's name.
 */
export default function StoriesPage() {
  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <PageIntro eyebrow="Belagavi District" title="Travel" titleItalic="stories" motif="corner">
            <p>Real people, real journeys through the district.</p>
          </PageIntro>

          <p className="mt-14 max-w-2xl font-serif text-[1.25rem] leading-relaxed text-charcoal sm:text-[1.4rem]">
            Nothing has been written for this section yet. It is here because
            the homepage points at it, and an empty page that says so is better
            than a broken link — or than travel writing invented to fill a grid.
          </p>

          <p className="mt-8 max-w-2xl leading-relaxed text-charcoal/75">
            In the meantime, the district&rsquo;s own record is worth reading —
            every place with the department&rsquo;s description of what is there
            and how many people came in 2024.
          </p>

          <Link href="/explore" className="group mt-8 inline-flex min-h-[44px] items-center gap-2.5">
            <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
              Browse every place
            </span>
            <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
              <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>

          <div className="mt-16">
            <ToBeConfirmed
              items={[
                "Whether the department wants commissioned travel writing here, or contributions from visitors.",
                "Who approves editorial copy before it is published under the department's name.",
                "Whether existing department publications can be reproduced in this section.",
              ]}
            />
          </div>

          <VineDivider className="mt-24" />
        </div>
      </section>
    </main>
  );
}
