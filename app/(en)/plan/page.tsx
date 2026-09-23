import Link from "next/link";
import type { Metadata } from "next";
import { PLAN_PAGES, PLAN_ORDER } from "@/content/plan-pages";
import { PLAN_ENTRIES } from "@/content/plan";
import { PageIntro } from "@/components/site/PageIntro";
import { PlanIcon } from "@/components/plan/PlanIcon";
import { VineDivider } from "@/components/ornament/Pattern";
import { alternates } from "@/app/siteMetadata";

export const metadata: Metadata = {
  title: "Plan Your Trip",
  description:
    "How to reach Belagavi district, how to get around it, and when to come — with what the Department of Tourism records, and what it does not.",
  alternates: alternates("/plan"),
};

export default function PlanPage() {
  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <PageIntro eyebrow="Belagavi District" title="Plan your" titleItalic="trip" motif="vine">
            <p>
              Thirteen taluks and about 13,400 square kilometres. These pages
              hold what the Department of Tourism&rsquo;s list actually records —
              and say plainly where it records nothing.
            </p>
          </PageIntro>

          <ul className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {PLAN_ORDER.map((slug) => {
              const page = PLAN_PAGES[slug];
              const entry = PLAN_ENTRIES.find((e) => e.slug === slug);
              return (
                <li key={slug}>
                  <Link href={`/plan/${slug}`} className="group block border-t border-sandstone/30 pt-6">
                    {entry && (
                      <span className="mb-5 block text-forest transition-colors duration-500 group-hover:text-turmeric">
                        <PlanIcon name={entry.icon} />
                      </span>
                    )}
                    <h2 className="font-serif text-[1.75rem] font-medium leading-tight text-forest transition-colors duration-500 group-hover:text-turmeric">
                      {page.title}{" "}
                      <span className="italic font-normal text-moss">{page.titleItalic}</span>
                    </h2>
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-charcoal/70">
                      {page.intro}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>

          <VineDivider className="mt-24" />
        </div>
      </section>
    </main>
  );
}
