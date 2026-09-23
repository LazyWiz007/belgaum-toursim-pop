import Link from "next/link";
import type { Metadata } from "next";
import { HERITAGE } from "@/content/plan";
import { allByCategory } from "@/content/destinations";
import { Frame } from "@/components/media/Frame";
import { PageIntro } from "@/components/site/PageIntro";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { DestinationCard } from "@/components/explore/DestinationCard";
import { VineDivider } from "@/components/ornament/Pattern";
import { ogImage } from "@/lib/og";
import { alternates } from "@/app/siteMetadata";

export const metadata: Metadata = {
  title: "Heritage",
  description:
    "Rattas, Kadambas, Yadavas, Hoysalas, Adil Shahis, Marathas and the British — the empires that built and held Belagavi district.",
  alternates: alternates("/heritage"),
  openGraph: { images: [{ url: ogImage(HERITAGE.media) }] },
};

/**
 * Every dynasty and date on this page is already sourced — `content/plan.ts`
 * carries the provenance comment mapping each one to the department's PDF.
 * Nothing new is asserted here; the page gives that paragraph room and links
 * to the places it refers to.
 */
const DYNASTIES = [
  { name: "Rattas", note: "Kamal Basadi at Belagavi Fort, raised 1204 under Ratta King Kartavirya IV. Parasgad fort, 10th century. The Chachadi agrahara, 1124." },
  { name: "Kadambas", note: "The Kamala Narayana Temple at Degaon, 1174, under the Goa Kadamba king Shivachitta Permadi." },
  { name: "Yadavas, Hoysalas, Bahmani Sultans, Adil Shahis and Marathas", note: "Each held Rajahamsagad fort in turn." },
  { name: "The British", note: "Met Rani Chennamma's revolt at Kittur in 1824. A century later, in December 1924, Gandhi presided over the Congress session at Belagavi — the only one he ever chaired." },
];

export default function HeritagePage() {
  const historic = allByCategory("historic").slice(0, 4);

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-24 pt-32 sm:px-8 sm:pt-40">
          <PageIntro
            eyebrow={HERITAGE.eyebrow}
            title={HERITAGE.title}
            titleItalic={HERITAGE.titleItalic}
            motif="medallion"
          >
            <p>{HERITAGE.body}</p>
          </PageIntro>

          <div className="mt-16 grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="mask-arch relative aspect-[4/5] overflow-hidden">
              <div className="absolute inset-0 [&>picture]:block [&>picture]:h-full [&>picture]:w-full">
                <Frame slug={HERITAGE.media} sizes="(max-width: 1024px) 92vw, 40vw" />
              </div>
            </div>

            <div>
              <ul className="space-y-10">
                {DYNASTIES.map((d) => (
                  <li key={d.name} className="border-t border-sandstone/30 pt-6">
                    <h2 className="font-serif text-[1.6rem] font-medium leading-tight text-forest">
                      {d.name}
                    </h2>
                    <p className="mt-3 max-w-xl leading-relaxed text-charcoal/75">{d.note}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-10 max-w-xl border-l-2 border-sandstone/40 pl-5 text-[0.9375rem] leading-relaxed text-charcoal/60">
                {HERITAGE.note} Every date above is drawn from the Department of
                Tourism&rsquo;s 2024 list.
              </p>
            </div>
          </div>

          <div className="mt-20">
            <ToBeConfirmed
              items={[
                "Which of these monuments are ASI-protected, and which are under the state department.",
                "Whether any carry restrictions on photography or access.",
                "Conservation status for the forts — several descriptions mention ruin without saying whether the site is safe to enter.",
              ]}
            />
          </div>

          <VineDivider className="mt-24" />

          <div className="mt-16 flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-serif text-[2rem] font-medium text-forest sm:text-[2.5rem]">
              Historic places
              <span className="italic font-normal text-moss"> to visit</span>
            </h2>
            <Link href="/explore?category=historic" className="group inline-flex items-center gap-2.5">
              <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                All {allByCategory("historic").length} historic places
              </span>
              <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
                <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </Link>
          </div>

          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 sm:gap-x-7 sm:gap-y-14 lg:grid-cols-4">
            {historic.map((d, i) => (
              <li key={d.slug}>
                <DestinationCard destination={d} index={i} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
