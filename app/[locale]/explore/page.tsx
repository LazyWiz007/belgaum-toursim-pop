import { Suspense } from "react";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  DESTINATIONS,
  CATEGORIES,
  taluks,
} from "@/content/destinations";
import { VineDivider, Pattern } from "@/components/ornament/Pattern";
import { DestinationGrid } from "@/components/explore/DestinationGrid";
import { ExploreFilters } from "@/components/explore/ExploreFilters";
import { TalukBrowse } from "@/components/explore/TalukBrowse";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";
import { EnglishContentNotice } from "@/components/site/EnglishContentNotice";

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  const t = await getTranslations<"explore">({ locale, namespace: "explore" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/explore"),
  };
}

export default async function ExplorePage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);

  const t = await getTranslations("explore");
  const tCommon = await getTranslations("common");

  const all = DESTINATIONS;
  const list = taluks();

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <Pattern
          name="lotus"
          opacity={0.04}
          className="pointer-events-none absolute -right-40 top-24 hidden w-[42rem] lg:block"
        />

        <div className="relative mx-auto max-w-[1600px] px-4 pb-24 pt-32 sm:px-8 sm:pt-40">
          <VineDivider className="mb-14 sm:mb-16" />

          <header className="max-w-3xl">
            <p className="label text-moss">{tCommon("district")}</p>
            <h1
              className="mt-4 font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.5rem, 5.2vw, 4rem)" }}
            >
              {t.rich("h1", {
                em: (chunks: ReactNode) => <span className="block italic font-normal text-moss">{chunks}</span>,
              })}
            </h1>
            {/* No totals. The figure is a snapshot of one 2024 list and goes
                stale the moment the department revises it — and the site was
                quoting two different ones (the sourced count and the full
                corpus) in different places. "Every place" is both truer and
                the thing worth saying. */}
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-charcoal/75">
              {t("standfirst", { count: list.length })}
            </p>
            <EnglishContentNotice />
          </header>

          {/* Taluk is the browse axis, not category: the department classifies
              62% of the district as one thing, so a category filter alone
              would put three quarters of the list in a single bucket. */}
          <TalukBrowse list={list} />

          <div className="mt-8 sm:mt-14">
            {/* useSearchParams() needs a Suspense boundary for this page to
                stay statically rendered. */}
            {/* Only the controls are suspended. The grid renders outside the
                boundary so all of it is in the static HTML — a production
                build prerenders a Suspense fallback, so anything inside one
                is invisible to a crawler and to a visitor without JS. */}
            <Suspense fallback={<div className="h-48" />}>
              <ExploreFilters
                total={all.length}
                categories={CATEGORIES}
                gridId="destination-grid"
              />
            </Suspense>
            <DestinationGrid id="destination-grid" destinations={all} />
          </div>

          <p className="mt-20 max-w-2xl border-l-2 border-sandstone/40 pl-5 text-[0.875rem] leading-relaxed text-charcoal/55">
            {t("sourceNote")}
          </p>
        </div>
      </section>
    </main>
  );
}
