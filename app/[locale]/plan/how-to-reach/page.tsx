import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PLAN_PAGES } from "@/content/plan-pages";
import { GETTING_HERE, SOURCE_READ } from "@/content/about";
import { PlanArticle } from "@/components/plan/PlanArticle";

const page = PLAN_PAGES["how-to-reach"];

export const metadata: Metadata = {
  title: `${page.title} ${page.titleItalic}`,
  description: page.intro,
  alternates: { canonical: "/plan/how-to-reach" },
};

export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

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
