import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SOURCE_READ } from "@/content/about";
import { PlanArticle } from "@/components/plan/PlanArticle";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";


export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  const p = await getTranslations<"planPages">({ locale, namespace: "planPages" });

  return {
    title: `${p("best-time.title")} ${p("best-time.titleItalic")}`,
    description: p("best-time.intro"),
    alternates: alternates(locale, "/plan/best-time"),
  };
}

/**
 * Both of the department's answers, side by side and attributed.
 *
 * They disagree on their own site. Showing one would look tidier and would
 * be a guess dressed as a fact.
 */
export default async function Page({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);

  const t = await getTranslations("plan");
  const a = await getTranslations("about");

  // Both of the department's contradictory answers, neither chosen.
  const answers = [
    { season: a("bestTime.overview"), where: t("bestTimeA") },
    { season: a("bestTime.practical"), where: t("bestTimeB") },
  ];

  return (
    <PlanArticle slug="best-time">
      <ul className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2">
        {answers.map((a) => (
          <li key={a.season} className="border-t border-sandstone/30 pt-6">
            <p className="font-serif text-[2rem] font-medium leading-tight text-forest">
              {a.season}
            </p>
            <p className="label mt-4 text-moss">{a.where}</p>
          </li>
        ))}
      </ul>
      <p className="mt-10 max-w-2xl text-[0.8125rem] leading-relaxed text-charcoal/50">
        {t("bestTimeNote", { date: SOURCE_READ })}
      </p>
    </PlanArticle>
  );
}
