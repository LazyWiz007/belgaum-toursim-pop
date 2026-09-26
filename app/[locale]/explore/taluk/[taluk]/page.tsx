import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  CATEGORIES,
  byTaluk,
  cardImage,
  taluks,
  talukSlug,
  talukFromSlug,
} from "@/content/destinations";
import { VineDivider, Pattern } from "@/components/ornament/Pattern";
import { DestinationGrid } from "@/components/explore/DestinationGrid";
import { ExploreFilters } from "@/components/explore/ExploreFilters";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";
import { EnglishContentNotice } from "@/components/site/EnglishContentNotice";

/**
 * One taluk.
 *
 * Taluk is a route rather than a query parameter: 13 real pages with their
 * own heading, their own metadata and a place in the sitemap. It is the axis
 * people actually browse by — and unlike category, it is evenly spread
 * (3 to 14 places each, against 76 of 111 in one category).
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return taluks().map((t) => ({ taluk: talukSlug(t.taluk) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams & { taluk: string }>;
}): Promise<Metadata> {
  const { taluk } = await params;
  const locale = await localeOf(params);
  const name = talukFromSlug(taluk);
  if (!name) return {};
  const n = byTaluk(name).length;
  const t = await getTranslations<"talukPage">({ locale, namespace: "talukPage" });
  return {
    title: t("metaTitle", { name }),
    description: t("metaDescription", { count: n, name }),
    alternates: alternates(locale, `/explore/taluk/${taluk}`),
  };
}

export default async function TalukPage({
  params,
}: {
  params: Promise<LocaleParams & { taluk: string }>;
}) {
  const { taluk } = await params;
  await enterLocale(params);

  const t = await getTranslations("talukPage");
  const tCommon = await getTranslations("common");
  const tPageIntro = await getTranslations("pageIntro");

  const name = talukFromSlug(taluk);
  if (!name) notFound();

  const places = byTaluk(name);
  const pictured = places.filter((d) => cardImage(d)).length;
  const others = taluks().filter((t) => t.taluk !== name);

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <Pattern
          name="mandala"
          opacity={0.04}
          className="pointer-events-none absolute -right-40 top-28 hidden w-[40rem] lg:block"
        />

        <div className="relative mx-auto max-w-[1600px] px-4 pb-24 pt-32 sm:px-8 sm:pt-40">
          <nav aria-label={tPageIntro("breadcrumb")} className="label text-moss">
            <Link href="/explore" className="transition-colors hover:text-turmeric">
              {tCommon("explore")}
            </Link>
            <span className="px-2 text-sandstone">/</span>
            <span className="text-charcoal/60">{name}</span>
          </nav>

          <header className="mt-10 max-w-3xl">
            <p className="label text-moss">{tCommon("district")}</p>
            <h1
              className="mt-4 font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.5rem, 5.2vw, 4rem)" }}
            >
              {name}
              <span className="block italic font-normal text-moss">{t("h1Suffix")}</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-charcoal/75">
              {t("standfirstCount", { count: places.length })}{" "}
              {pictured === 0
                ? t("photoNone")
                : pictured === places.length
                  ? t("photoAll")
                  : t("photoSome", { count: pictured })}
            </p>
            <EnglishContentNotice />
          </header>

          <div className="mt-14">
            {/* Only the controls are suspended. The grid renders outside the
                boundary so all of it is in the static HTML — a production
                build prerenders a Suspense fallback, so anything inside one
                is invisible to a crawler and to a visitor without JS. */}
            <Suspense fallback={<div className="h-48" />}>
              <ExploreFilters
                total={places.length}
                categories={CATEGORIES}
                gridId="destination-grid"
              />
            </Suspense>
            <DestinationGrid id="destination-grid" destinations={places} />
          </div>

          <nav aria-label={t("otherTaluks")} className="mt-24 border-t border-sandstone/30 pt-10">
            <h2 className="label text-sandstone">{t("otherTaluks")}</h2>
            <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
              {others.map((o) => (
                <li key={o.taluk}>
                  <Link
                    href={`/explore/taluk/${talukSlug(o.taluk)}`}
                    className="group inline-flex items-baseline gap-2"
                  >
                    <span className="font-serif text-[1.25rem] text-forest transition-colors duration-500 group-hover:text-turmeric">
                      {o.taluk}
                    </span>
                    <span className="label tabular-nums text-moss/60">{o.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <VineDivider className="mt-20" />
        </div>
      </section>
    </main>
  );
}
