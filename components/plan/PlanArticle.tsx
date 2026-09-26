import { Link } from "@/i18n/navigation";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { PLAN_ORDER, type PlanSlug } from "@/content/plan-pages";
import { PageIntro } from "@/components/site/PageIntro";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { VineDivider } from "@/components/ornament/Pattern";
import { messageList } from "@/lib/messages";

/**
 * The shell every Plan Your Trip page uses: intro, whatever we can honestly
 * show, the outstanding questions, and the other four pages.
 *
 * A server component, so `planPages` never has to reach the browser — it is
 * the longest namespace in the catalogue and only these five pages render it.
 */
export function PlanArticle({ slug, children }: { slug: PlanSlug; children?: ReactNode }) {
  const t = useTranslations("plan");
  const p = useTranslations("planPages");
  const others = PLAN_ORDER.filter((s) => s !== slug);

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <PageIntro
            eyebrow={t("eyebrow")}
            title={p(`${slug}.title`)}
            titleItalic={p(`${slug}.titleItalic`)}
            breadcrumb={{ label: t("breadcrumb"), href: "/plan" }}
            motif="vine"
          >
            <p>{p(`${slug}.intro`)}</p>
          </PageIntro>

          {/* `where-to-stay` has no `have`: the department's list records no
              accommodation at all, so there is nothing we can honestly show. */}
          {p.has(`${slug}.have`) && (
            <p className="mt-14 max-w-2xl font-serif text-[1.25rem] leading-relaxed text-charcoal sm:text-[1.4rem]">
              {p(`${slug}.have`)}
            </p>
          )}

          {children}

          <div className="mt-16">
            {/* `raw` because this message is a list, not a string — see
                `messageList`, which checks that it really is one. */}
            <ToBeConfirmed
              items={messageList(p.raw(`${slug}.confirm`), `planPages.${slug}.confirm`)}
            />
          </div>

          <VineDivider className="mt-24" />

          <nav aria-label={t("otherPagesNav")} className="mt-16">
            <h2 className="label text-sandstone">{t("alsoIn")}</h2>
            <ul className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((o) => (
                <li key={o}>
                  <Link
                    href={`/plan/${o}`}
                    className="group block border-t border-sandstone/30 pt-4"
                  >
                    <span className="font-serif text-[1.35rem] text-forest transition-colors duration-500 group-hover:text-turmeric">
                      {p(`${o}.title`)} {p(`${o}.titleItalic`)}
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
