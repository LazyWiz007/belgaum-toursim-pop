import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { GETTING_HERE, SOURCE_READ } from "@/content/about";
import { PlanArticle } from "@/components/plan/PlanArticle";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";


export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  const p = await getTranslations<"planPages">({ locale, namespace: "planPages" });

  return {
    title: `${p("how-to-reach.title")} ${p("how-to-reach.titleItalic")}`,
    description: p("how-to-reach.intro"),
    alternates: { canonical: "/plan/how-to-reach" },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);

  const t = await getTranslations("plan");

  return (
    <PlanArticle slug="how-to-reach">
      <ul className="mt-14 grid gap-x-12 gap-y-10 lg:grid-cols-3">
        {GETTING_HERE.map((m) => (
          <li key={m.mode} className="border-t border-sandstone/30 pt-6">
            <h2 className="label text-turmeric">{m.mode}</h2>
            <p className="mt-4 leading-relaxed text-charcoal/80">{m.body}</p>
          </li>
        ))}
      </ul>
      <p className="mt-10 max-w-2xl text-[0.8125rem] leading-relaxed text-charcoal/50">
        {t("howToReachNote", { date: SOURCE_READ })}
      </p>
    </PlanArticle>
  );
}
