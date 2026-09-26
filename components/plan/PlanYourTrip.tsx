import { getTranslations } from "next-intl/server";
import { PLAN_ENTRIES, FEATURED_ITINERARY } from "@/content/plan";
import { Frame } from "@/components/media/Frame";
import { Pattern } from "@/components/ornament/Pattern";
import { ScriptNote } from "@/components/ornament/ScriptNote";
import { PlanIcon } from "./PlanIcon";
import { Link } from "@/i18n/navigation";

/**
 * The practical band.
 *
 * Runs full-bleed rather than as a rounded card: the page reads as one
 * continuous journey, and a floating panel would break that. Forest over
 * photography is the one place the palette goes dark — everything above and
 * below it is ivory, so it lands as a deliberate pause.
 */
export async function PlanYourTrip() {
  const t = await getTranslations("plan");
  return (
    <section
      id="plan"
      aria-labelledby="plan-heading"
      className="relative isolate overflow-hidden bg-forest"
    >
      {/* Background photograph, held well back. */}
      <div aria-hidden="true" className="absolute inset-0">
        <Frame slug="plan-band" sizes="100vw" position="center 38%" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(18,42,31,0.95) 0%, rgba(18,42,31,0.88) 42%, rgba(18,42,31,0.62) 100%)",
        }}
      />

      <div className="relative mx-auto max-w-[1600px] px-4 py-24 sm:px-8 sm:py-28 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <div className="relative">
            {/* Sits in the gap beside the heading. It has no home at the top
                of the band — the fixed nav covers that — and none below the
                icons, where it collided with the last one. */}
            <ScriptNote
              lines={[t("scriptNoteA"), t("scriptNoteB")]}
              className="absolute right-4 top-[4.25rem] hidden text-[1.75rem] xl:block"
            />
            <p className="label text-warm">{t("makeItHappen")}</p>
            <h2
              id="plan-heading"
              className="mt-4 font-serif font-medium leading-[1.05] text-ivory"
              style={{
                fontSize: "clamp(2.5rem, 5.2vw, 4rem)",
                textShadow: "0 1px 24px rgba(12,28,20,0.5)",
              }}
            >
              {t("heading")}
            </h2>
            <p className="mt-4 max-w-lg text-[1.0625rem] font-medium text-ivory/85">
              {t("planStandfirst")}
            </p>

            <ul className="mt-12 flex flex-wrap gap-x-10 gap-y-9 sm:gap-x-14">
              {PLAN_ENTRIES.map((entry) => (
                <li key={entry.slug}>
                  <Link href={entry.href} className="group flex w-[7.5rem] flex-col items-start gap-3.5">
                    <span
                      className="flex h-14 w-14 items-center justify-center rounded-full border border-ivory/35 text-ivory
                                 transition-all duration-500 group-hover:border-turmeric group-hover:bg-ivory/10 group-hover:text-warm"
                      style={{ transitionTimingFunction: "var(--ease-cine)" }}
                    >
                      <PlanIcon name={entry.icon} />
                    </span>
                    <span>
                      <span className="block text-[0.9375rem] font-semibold leading-snug text-ivory transition-colors duration-500 group-hover:text-warm">
                        {t(`entries.${entry.slug}.label`)}
                      </span>
                      <span className="mt-0.5 block text-[0.8125rem] font-normal leading-snug text-ivory/60">
                        {t(`entries.${entry.slug}.hint`)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Featured itinerary. Borderless like everything else — the image
              and the darker ground do the separating, not a box. */}
          <Link
            href={FEATURED_ITINERARY.href}
            className="group relative block w-full overflow-hidden lg:w-[26rem] xl:w-[30rem]"
          >
            <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10] lg:aspect-[5/4]">
              <Frame
                slug={FEATURED_ITINERARY.media}
                sizes="(max-width: 1024px) 100vw, 30rem"
                className="transition-transform duration-[900ms] group-hover:scale-[1.06]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(14,34,25,0.96) 0%, rgba(14,34,25,0.88) 22%, rgba(14,34,25,0.5) 48%, rgba(14,34,25,0.12) 78%)",
                }}
              />
              <Pattern
                name="medallion"
                opacity={0.14}
                className="pointer-events-none absolute -right-8 -top-10 w-40"
              />

              <div
                className="absolute inset-x-0 bottom-0 p-6 sm:p-7"
                style={{ textShadow: "0 1px 18px rgba(10,24,17,0.85)" }}
              >
                <p className="label text-warm">{t("featured.eyebrow")}</p>
                <h3 className="mt-2 font-serif text-[1.875rem] font-medium leading-tight text-ivory sm:text-[2.125rem]">
                  {t("featured.title")}
                </h3>
                <p className="mt-2.5 max-w-sm text-[0.9375rem] font-normal leading-relaxed text-ivory/85">
                  {t("featured.summary")}
                </p>
                <span className="mt-4 inline-flex items-center gap-2.5">
                  <span className="label text-ivory transition-colors duration-500 group-hover:text-warm">
                    {t("viewItinerary")}
                  </span>
                  <svg
                    width="14"
                    height="9"
                    viewBox="0 0 13 9"
                    fill="none"
                    aria-hidden="true"
                    className="text-turmeric transition-transform duration-700 group-hover:translate-x-1"
                    style={{ transitionTimingFunction: "var(--ease-cine)" }}
                  >
                    <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
              </div>

              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-turmeric transition-transform duration-[800ms] group-hover:scale-x-100"
                style={{ transitionTimingFunction: "var(--ease-cine)" }}
              />
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
