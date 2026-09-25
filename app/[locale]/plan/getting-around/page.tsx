import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PLAN_PAGES } from "@/content/plan-pages";
import { GETTING_AROUND, SOURCE_READ } from "@/content/about";
import { TRAVEL_ASSUMPTIONS } from "@/lib/geo";
import { PlanArticle } from "@/components/plan/PlanArticle";

const page = PLAN_PAGES["getting-around"];

export const metadata: Metadata = {
  title: `${page.title} ${page.titleItalic}`,
  description: page.intro,
  alternates: { canonical: "/plan/getting-around" },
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
    <PlanArticle slug="getting-around">
      <div className="mt-14 flex flex-wrap gap-x-12 gap-y-6">
        {GETTING_AROUND.map((m) => (
          <p key={m} className="font-serif text-[1.75rem] text-forest">
            {m}
          </p>
        ))}
      </div>
      <p className="mt-10 max-w-2xl text-[0.8125rem] leading-relaxed text-charcoal/50">
        {t("gettingAroundNote", {
          date: SOURCE_READ,
          speed: TRAVEL_ASSUMPTIONS.AVERAGE_SPEED_KMH,
          roadFactor: TRAVEL_ASSUMPTIONS.ROAD_FACTOR,
        })}
      </p>
    </PlanArticle>
  );
}
