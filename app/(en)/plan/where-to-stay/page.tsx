import type { Metadata } from "next";
import { PLAN_PAGES } from "@/content/plan-pages";
import { PlanArticle } from "@/components/plan/PlanArticle";
import { alternates } from "@/app/siteMetadata";

const page = PLAN_PAGES["where-to-stay"];

export const metadata: Metadata = {
  title: `${page.title} ${page.titleItalic}`,
  description: page.intro,
  alternates: alternates("/plan/where-to-stay"),
};

export default function Page() {
  return <PlanArticle slug="where-to-stay" />;
}
