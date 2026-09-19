import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  DESTINATIONS,
  CATEGORIES,
  cardImage,
  taluks,
  talukSlug,
} from "@/content/destinations";
import { VineDivider, Pattern } from "@/components/ornament/Pattern";
import { DestinationGrid } from "@/components/explore/DestinationGrid";
import { ExploreFilters } from "@/components/explore/ExploreFilters";

export const metadata: Metadata = {
  title: "Explore",
  description:
    "Every place the Department of Tourism records in Belagavi district — 101 destinations across 13 taluks, with forts, basadis, temples and the Western Ghats.",
  alternates: { canonical: "/explore" },
};

export default function ExplorePage() {
  const all = DESTINATIONS;
  const pictured = DESTINATIONS.filter((d) => cardImage(d)).length;
  const list = taluks();
  const official = all.filter((d) => d.sourced).length;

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
            <p className="label text-moss">Belagavi District</p>
            <h1
              className="mt-4 font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.5rem, 5.2vw, 4rem)" }}
            >
              Every place
              <span className="block italic font-normal text-moss">in the district</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-charcoal/75">
              The Department of Tourism records {official} places across{" "}
              {list.length} taluks. {pictured} of them carry a photograph —
              most from the department&rsquo;s own list. The handful that do not
              are here too: a place does not stop existing because nobody has
              photographed it yet.
            </p>
          </header>

          {/* Taluk is the browse axis, not category: the department classifies
              62% of the district as one thing, so a category filter alone
              would put three quarters of the list in a single bucket. */}
          <nav aria-label="Taluks" className="mt-14">
            <h2 className="label text-sandstone">Browse by taluk</h2>
            <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
              {list.map((t) => (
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

          <div className="mt-14">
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
            Source: Department of Tourism, Belagavi District — List of Tourist
            Places, January to December 2024. The list records no opening hours
            and no entry fees, so neither this site nor the assistant states
            any.
          </p>
        </div>
      </section>
    </main>
  );
}
