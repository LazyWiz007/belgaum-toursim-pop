import type { Metadata } from "next";
import { PLAN_PAGES } from "@/content/plan-pages";
import { GETTING_AROUND, SOURCE_READ } from "@/content/about";
import { TRAVEL_ASSUMPTIONS } from "@/lib/geo";
import { PlanArticle } from "@/components/plan/PlanArticle";
import { alternates } from "@/app/siteMetadata";

const page = PLAN_PAGES["getting-around"];

export const metadata: Metadata = {
  title: `${page.title} ${page.titleItalic}`,
  description: page.intro,
  alternates: alternates("/plan/getting-around"),
};

export default function Page() {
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
        Source: Department of Tourism, karnatakatourism.org, read on {SOURCE_READ}.
        Drive-time estimates on destination pages assume{" "}
        {TRAVEL_ASSUMPTIONS.AVERAGE_SPEED_KMH} km/h door to door, with
        straight-line distance multiplied by {TRAVEL_ASSUMPTIONS.ROAD_FACTOR}{" "}
        for road.
      </p>
    </PlanArticle>
  );
}
