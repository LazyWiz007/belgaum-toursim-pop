import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SOURCE_READ } from "@/content/about";
import { TRAVEL_ASSUMPTIONS } from "@/lib/geo";
import { PlanArticle } from "@/components/plan/PlanArticle";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";
import { messageList } from "@/lib/messages";


export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  const p = await getTranslations<"planPages">({ locale, namespace: "planPages" });

  return {
    title: `${p("getting-around.title")} ${p("getting-around.titleItalic")}`,
    description: p("getting-around.intro"),
    alternates: alternates(locale, "/plan/getting-around"),
  };
}

export default async function Page({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);

  const t = await getTranslations("plan");
  const a = await getTranslations("about");

  return (
    <PlanArticle slug="getting-around">
      <div className="mt-14 flex flex-wrap gap-x-12 gap-y-6">
        {messageList(a.raw("gettingAround"), "about.gettingAround").map((m) => (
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
