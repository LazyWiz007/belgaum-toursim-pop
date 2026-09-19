import type { Metadata } from "next";
import { PLAN_PAGES } from "@/content/plan-pages";
import { PlanArticle } from "@/components/plan/PlanArticle";

const page = PLAN_PAGES["itineraries"];

export const metadata: Metadata = {
  title: `${page.title} ${page.titleItalic}`,
  description: page.intro,
  alternates: { canonical: "/plan/itineraries" },
};

export default function Page() {
  return <PlanArticle slug="itineraries" />;
}
