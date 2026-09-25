import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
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
    title: `${p("where-to-stay.title")} ${p("where-to-stay.titleItalic")}`,
    description: p("where-to-stay.intro"),
    alternates: alternates(locale, "/plan/where-to-stay"),
  };
}

// `setRequestLocale` in every page is what makes the route prerender —
// see the homepage for the details.
export default async function Page({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);
  return <PlanArticle slug="where-to-stay" />;
}
