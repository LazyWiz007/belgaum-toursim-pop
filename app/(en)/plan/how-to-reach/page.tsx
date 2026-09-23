import type { Metadata } from "next";
import { PLAN_PAGES } from "@/content/plan-pages";
import { GETTING_HERE, SOURCE_READ } from "@/content/about";
import { PlanArticle } from "@/components/plan/PlanArticle";
import { alternates } from "@/app/siteMetadata";

const page = PLAN_PAGES["how-to-reach"];

export const metadata: Metadata = {
  title: `${page.title} ${page.titleItalic}`,
  description: page.intro,
  alternates: alternates("/plan/how-to-reach"),
};

export default function Page() {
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
        Source: Department of Tourism, karnatakatourism.org, read on {SOURCE_READ}.
      </p>
    </PlanArticle>
  );
}
