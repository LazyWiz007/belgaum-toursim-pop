import Link from "next/link";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { PLAN_PAGES, PLAN_ORDER } from "@/content/plan-pages";
import { PageIntro } from "@/components/site/PageIntro";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { VineDivider } from "@/components/ornament/Pattern";

/**
 * The shell every Plan Your Trip page uses: intro, whatever we can honestly
 * show, the outstanding questions, and the other four pages.
 */
export function PlanArticle({ slug, children }: { slug: string; children?: ReactNode }) {
  const t = useTranslations("plan");
  const page = PLAN_PAGES[slug];
  const others = PLAN_ORDER.filter((s) => s !== slug).map((s) => PLAN_PAGES[s]);

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <PageIntro
            eyebrow={page.eyebrow}
            title={page.title}
            titleItalic={page.titleItalic}
            breadcrumb={{ label: t("breadcrumb"), href: "/plan" }}
            motif="vine"
          >
            <p>{page.intro}</p>
          </PageIntro>

          {page.have && (
            <p className="mt-14 max-w-2xl font-serif text-[1.25rem] leading-relaxed text-charcoal sm:text-[1.4rem]">
              {page.have}
            </p>
          )}

          {children}

          <div className="mt-16">
            <ToBeConfirmed items={page.confirm} />
          </div>

          <VineDivider className="mt-24" />

          <nav aria-label={t("otherPagesNav")} className="mt-16">
            <h2 className="label text-sandstone">{t("alsoIn")}</h2>
            <ul className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link
                    href={`/plan/${o.slug}`}
                    className="group block border-t border-sandstone/30 pt-4"
                  >
                    <span className="font-serif text-[1.35rem] text-forest transition-colors duration-500 group-hover:text-turmeric">
                      {o.title} {o.titleItalic}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </main>
  );
}
