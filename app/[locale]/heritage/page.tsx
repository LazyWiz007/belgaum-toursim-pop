import { Link } from "@/i18n/navigation";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { HERITAGE } from "@/content/plan";
import { allByCategory } from "@/content/destinations";
import { Frame } from "@/components/media/Frame";
import { PageIntro } from "@/components/site/PageIntro";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { DestinationCard } from "@/components/explore/DestinationCard";
import { VineDivider } from "@/components/ornament/Pattern";
import { ogImage } from "@/lib/og";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  const t = await getTranslations<"heritage">({ locale, namespace: "heritage" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/heritage"),
    openGraph: { images: [{ url: ogImage(HERITAGE.media) }] },
  };
}

export default async function HeritagePage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);

  const t = await getTranslations("heritage");

  /**
   * Every dynasty and date on this page is already sourced — `content/plan.ts`
   * carries the provenance comment mapping each one to the department's PDF.
   * Nothing new is asserted here; the page gives that paragraph room and links
   * to the places it refers to.
   */
  const dynasties = [
    { name: t("dynasties.rattas.name"), note: t("dynasties.rattas.note") },
    { name: t("dynasties.kadambas.name"), note: t("dynasties.kadambas.note") },
    { name: t("dynasties.others.name"), note: t("dynasties.others.note") },
    { name: t("dynasties.british.name"), note: t("dynasties.british.note") },
  ];

  const historic = allByCategory("historic").slice(0, 4);

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-24 pt-32 sm:px-8 sm:pt-40">
          <PageIntro
            eyebrow={t("teaser.eyebrow")}
            title={t("teaser.title")}
            titleItalic={t("teaser.titleItalic")}
            motif="medallion"
          >
            <p>{t("teaser.body")}</p>
          </PageIntro>

          <div className="mt-16 grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="mask-arch relative aspect-[4/5] overflow-hidden">
              <div className="absolute inset-0 [&>picture]:block [&>picture]:h-full [&>picture]:w-full">
                <Frame slug={HERITAGE.media} sizes="(max-width: 1024px) 92vw, 40vw" />
              </div>
            </div>

            <div>
              <ul className="space-y-10">
                {dynasties.map((d) => (
                  <li key={d.name} className="border-t border-sandstone/30 pt-6">
                    <h2 className="font-serif text-[1.6rem] font-medium leading-tight text-forest">
                      {d.name}
                    </h2>
                    <p className="mt-3 max-w-xl leading-relaxed text-charcoal/75">{d.note}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-10 max-w-xl border-l-2 border-sandstone/40 pl-5 text-[0.9375rem] leading-relaxed text-charcoal/60">
                {t("teaser.note")} {t("noteSuffix")}
              </p>
            </div>
          </div>

          <div className="mt-20">
            <ToBeConfirmed
              items={[
                t("tbcAsi"),
                t("tbcRestrictions"),
                t("tbcConservation"),
              ]}
            />
          </div>

          <VineDivider className="mt-24" />

          <div className="mt-16 flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-serif text-[2rem] font-medium text-forest sm:text-[2.5rem]">
              {t.rich("h2", {
                em: (chunks: ReactNode) => <span className="italic font-normal text-moss">{chunks}</span>,
              })}
            </h2>
            <Link href="/explore?category=historic" className="group inline-flex items-center gap-2.5">
              <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                {t("allHistoric", { count: allByCategory("historic").length })}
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
