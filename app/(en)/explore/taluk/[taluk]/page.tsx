import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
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
import { alternates } from "@/app/siteMetadata";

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
  params: Promise<{ taluk: string }>;
}): Promise<Metadata> {
  const { taluk } = await params;
  const name = talukFromSlug(taluk);
  if (!name) return {};
  const n = byTaluk(name).length;
  return {
    title: `${name} Taluk`,
    description: `${n} places in ${name} taluk, Belagavi district — from the Department of Tourism's official list.`,
    alternates: alternates(`/explore/taluk/${taluk}`),
  };
}

export default async function TalukPage({
  params,
}: {
  params: Promise<{ taluk: string }>;
}) {
  const { taluk } = await params;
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
          <nav aria-label="Breadcrumb" className="label text-moss">
            <Link href="/explore" className="transition-colors hover:text-turmeric">
              Explore
            </Link>
            <span className="px-2 text-sandstone">/</span>
            <span className="text-charcoal/60">{name}</span>
          </nav>

          <header className="mt-10 max-w-3xl">
            <p className="label text-moss">Belagavi District</p>
            <h1
              className="mt-4 font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.5rem, 5.2vw, 4rem)" }}
            >
              {name}
              <span className="block italic font-normal text-moss">taluk</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-charcoal/75">
              {places.length} {places.length === 1 ? "place" : "places"} the
              department records here.{" "}
              {pictured === 0
                ? "We hold no photography of this taluk yet — every entry below is drawn from the department's own description."
                : pictured === places.length
                  ? "Every one of them carries a photograph."
                  : `${pictured} of them carry a photograph.`}
            </p>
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

          <nav aria-label="Other taluks" className="mt-24 border-t border-sandstone/30 pt-10">
            <h2 className="label text-sandstone">Other taluks</h2>
            <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
              {others.map((t) => (
                <li key={t.taluk}>
                  <Link
                    href={`/explore/taluk/${talukSlug(t.taluk)}`}
                    className="group inline-flex items-baseline gap-2"
                  >
                    <span className="font-serif text-[1.25rem] text-forest transition-colors duration-500 group-hover:text-turmeric">
                      {t.taluk}
                    </span>
                    <span className="label tabular-nums text-moss/60">{t.count}</span>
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
