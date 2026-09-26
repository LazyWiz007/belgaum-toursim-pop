import { Link } from "@/i18n/navigation";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { taluks, talukSlug, byTaluk, cardImage } from "@/content/destinations";
import { VineDivider, Pattern } from "@/components/ornament/Pattern";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  const t = await getTranslations<"taluks">({ locale, namespace: "taluks" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/explore/taluk"),
  };
}

export default async function TaluksPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);

  const t = await getTranslations("taluks");
  const tCommon = await getTranslations("common");
  const tPageIntro = await getTranslations("pageIntro");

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
          <nav aria-label={tPageIntro("breadcrumb")} className="label text-moss">
            <Link href="/explore" className="transition-colors hover:text-turmeric">
              {tCommon("explore")}
            </Link>
            <span className="px-2 text-sandstone">/</span>
            <span className="text-charcoal/60">{t("breadcrumb")}</span>
          </nav>

          <header className="mt-10 max-w-3xl">
            <p className="label text-moss">{tCommon("district")}</p>
            <h1
              className="mt-4 font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.5rem, 5.2vw, 4rem)" }}
            >
              {t.rich("h1", {
                em: (chunks: ReactNode) => <span className="block italic font-normal text-moss">{chunks}</span>,
              })}
            </h1>
          </header>

          <ul className="mt-16 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((entry) => {
              const places = byTaluk(entry.taluk);
              const pictured = places.filter((d) => cardImage(d)).length;
              return (
                <li key={entry.taluk}>
                  <Link
                    href={`/explore/taluk/${talukSlug(entry.taluk)}`}
                    className="group block border-t border-sandstone/30 pt-5"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h2 className="font-serif text-[1.75rem] font-medium text-forest transition-colors duration-500 group-hover:text-turmeric">
                        {entry.taluk}
                      </h2>
                      <span className="label tabular-nums text-sandstone">{entry.count}</span>
                    </div>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-charcoal/70">
                      {places
                        .slice(0, 3)
                        .map((d) => d.name)
                        .join(", ")}
                      {entry.count > 3 ? t("andMore", { count: entry.count - 3 }) : ""}
                    </p>
                    {pictured === 0 && (
                      <p className="label mt-3 text-moss/60">{t("noPhotographyYet")}</p>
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
