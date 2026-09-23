import type { Metadata } from "next";
import { PLAN_PAGES } from "@/content/plan-pages";
import { PlanArticle } from "@/components/plan/PlanArticle";
import { alternates } from "@/app/siteMetadata";

const page = PLAN_PAGES["itineraries"];

export const metadata: Metadata = {
  title: `${page.title} ${page.titleItalic}`,
  description: page.intro,
  alternates: alternates("/plan/itineraries"),
};

export default function Page() {
  return <PlanArticle slug="itineraries" />;
}
