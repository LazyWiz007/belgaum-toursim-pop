import Link from "next/link";
import type { Metadata } from "next";
import { taluks, talukSlug, byTaluk, cardImage } from "@/content/destinations";
import { VineDivider, Pattern } from "@/components/ornament/Pattern";
import { alternates } from "@/app/siteMetadata";

export const metadata: Metadata = {
  title: "Taluks",
  description:
    "The 13 taluks of Belagavi district and the places the Department of Tourism records in each.",
  alternates: alternates("/explore/taluk"),
};

export default function TaluksPage() {
  const list = taluks();

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <Pattern
          name="medallion"
          opacity={0.04}
          className="pointer-events-none absolute -right-32 top-32 hidden w-[38rem] lg:block"
        />

        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <nav aria-label="Breadcrumb" className="label text-moss">
            <Link href="/explore" className="transition-colors hover:text-turmeric">
              Explore
            </Link>
            <span className="px-2 text-sandstone">/</span>
            <span className="text-charcoal/60">Taluks</span>
          </nav>

          <header className="mt-10 max-w-3xl">
            <p className="label text-moss">Belagavi District</p>
            <h1
              className="mt-4 font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.5rem, 5.2vw, 4rem)" }}
            >
              Thirteen
              <span className="block italic font-normal text-moss">taluks</span>
            </h1>
          </header>

          <ul className="mt-16 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((t) => {
              const places = byTaluk(t.taluk);
              const pictured = places.filter((d) => cardImage(d)).length;
              return (
                <li key={t.taluk}>
                  <Link
                    href={`/explore/taluk/${talukSlug(t.taluk)}`}
                    className="group block border-t border-sandstone/30 pt-5"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h2 className="font-serif text-[1.75rem] font-medium text-forest transition-colors duration-500 group-hover:text-turmeric">
                        {t.taluk}
                      </h2>
                      <span className="label tabular-nums text-sandstone">{t.count}</span>
                    </div>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-charcoal/70">
                      {places
                        .slice(0, 3)
                        .map((d) => d.name)
                        .join(", ")}
                      {t.count > 3 ? ` and ${t.count - 3} more` : ""}
                    </p>
                    {pictured === 0 && (
                      <p className="label mt-3 text-moss/60">No photography yet</p>
                    )}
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
