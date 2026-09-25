import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { PLAN_PAGES } from "@/content/plan-pages";
import { PlanArticle } from "@/components/plan/PlanArticle";

const page = PLAN_PAGES["where-to-stay"];

export const metadata: Metadata = {
  title: `${page.title} ${page.titleItalic}`,
  description: page.intro,
  alternates: { canonical: "/plan/where-to-stay" },
};

// `setRequestLocale` in every page is what makes the route prerender —
// see the homepage for the details.
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PlanArticle slug="where-to-stay" />;
}
