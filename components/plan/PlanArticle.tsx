import { Link } from "@/i18n/navigation";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { PLAN_ORDER, type PlanSlug } from "@/content/plan-pages";
import { PageIntro } from "@/components/site/PageIntro";
import { VineDivider } from "@/components/ornament/Pattern";

/**
 * The shell every Plan Your Trip page uses: intro, whatever we can honestly
 * show, the outstanding questions, and the other four pages.
 *
 * A server component, so `planPages` never has to reach the browser — it is
 * the longest namespace in the catalogue and only these five pages render it.
 */
/** The pages that can honestly show something beyond the intro. */
const WITH_HAVE = ["how-to-reach", "getting-around", "best-time", "itineraries"] as const;
type SlugWithHave = (typeof WITH_HAVE)[number];
const hasHave = (slug: PlanSlug): slug is SlugWithHave =>
  (WITH_HAVE as readonly string[]).includes(slug);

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
              accommodation at all, so there is nothing we can honestly show.
              Narrowed rather than tested with `p.has()`, because
              `planPages.where-to-stay.have` is not a valid key and a template
              literal over every slug therefore is not either. tsc only started
              saying so once the `confirm` arrays left this namespace —
              next-intl's key type widens when it meets an array, so these keys
              were going unchecked. Both directions are guarded now: a slug
              listed here without the message fails tsc, and a message without
              a slug listed here is an orphan `npm run check:i18n` reports. */}
          {hasHave(slug) && (
            <p className="mt-14 max-w-2xl font-serif text-[1.25rem] leading-relaxed text-charcoal sm:text-[1.4rem]">
              {p(`${slug}.have`)}
            </p>
          )}

          {children}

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
