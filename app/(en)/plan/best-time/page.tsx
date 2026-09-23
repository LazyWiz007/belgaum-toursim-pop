import type { Metadata } from "next";
import { PLAN_PAGES } from "@/content/plan-pages";
import { BEST_TIME, SOURCE_READ } from "@/content/about";
import { PlanArticle } from "@/components/plan/PlanArticle";
import { alternates } from "@/app/siteMetadata";

const page = PLAN_PAGES["best-time"];

export const metadata: Metadata = {
  title: `${page.title} ${page.titleItalic}`,
  description: page.intro,
  alternates: alternates("/plan/best-time"),
};

/**
 * Both of the department's answers, side by side and attributed.
 *
 * They disagree on their own site. Showing one would look tidier and would
 * be a guess dressed as a fact.
 */
export default function Page() {
  const answers = [
    { season: BEST_TIME.overview, where: "The department's Belagavi destination page" },
    { season: BEST_TIME.practical, where: "Its practical-advice panel, on the same page" },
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
        Both read at karnatakatourism.org on {SOURCE_READ}. The overlap —
        November to February — is the safe answer until the department
        confirms which is intended.
      </p>
    </PlanArticle>
  );
}
