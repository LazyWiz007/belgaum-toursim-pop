import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { DESTINATIONS } from "@/content/destinations";
import { PageIntro } from "@/components/site/PageIntro";
import { DestinationCard } from "@/components/explore/DestinationCard";
import { VineDivider } from "@/components/ornament/Pattern";

/**
 * Renders inside the root layout, so it inherits the nav, the footer and the
 * assistant for free.
 *
 * This is also what an unknown `/explore/<slug>` hits, because the detail
 * route sets `dynamicParams = false`.
 */
export default async function NotFound() {
  const t = await getTranslations("notFound");
  const tCommon = await getTranslations("common");

  const top = [...DESTINATIONS]
    .filter((d) => d.annualVisitors !== null)
    .sort((a, b) => (b.annualVisitors ?? 0) - (a.annualVisitors ?? 0))
    .slice(0, 3);

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <PageIntro eyebrow={t("eyebrow")} title={t("titleA")} titleItalic={t("titleB")} motif="arch">
            <p>{t("standfirst")}</p>
          </PageIntro>

          <Link href="/explore" className="group mt-10 inline-flex min-h-[44px] items-center gap-2.5">
            <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
              {tCommon("browseEveryPlace")}
            </span>
            <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
              <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>

          <VineDivider className="mt-20" />

          <h2 className="mt-16 font-serif text-[1.75rem] font-medium text-forest">
            {t("busiest")}
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 sm:gap-x-7 sm:gap-y-14 lg:grid-cols-3">
            {top.map((d, i) => (
              <li key={d.slug}>
                <DestinationCard
                  destination={d}
                  index={i}
                  sizes="(max-width: 640px) 46vw, (max-width: 1024px) 46vw, 31vw"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
