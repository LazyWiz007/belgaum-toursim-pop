import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { EVENTS, EVENTS_INTRO, type EventCard } from "@/content/events";
import { Frame } from "@/components/media/Frame";
import { VineDivider } from "@/components/ornament/Pattern";
import { Link } from "@/i18n/navigation";

/**
 * Events & Stories.
 *
 * Heading on the left, cards on the right — the last section before the page
 * ends, so it settles rather than running off-frame like the ones above it.
 *
 * Dates: only Rajyotsava carries one, and it is the statewide date with a
 * caveat. Kittur Utsava's dates are not in the department's list, so the badge
 * says so instead of showing a plausible-looking guess. See content/events.ts.
 */
export async function EventsStories() {
  const t = await getTranslations("events");
  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="relative overflow-hidden bg-ivory pb-28 pt-4 sm:pb-36"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <VineDivider className="mb-16 sm:mb-20" />

        <div className="grid gap-12 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16 xl:gap-20">
          <header className="lg:pt-2">
            <p className="label text-moss">{t("intro.eyebrow")}</p>
            <h2
              id="events-heading"
              className="mt-4 font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.25rem, 4vw, 3.25rem)" }}
            >
              {t("intro.title")}
              <span className="block italic font-normal text-moss">
                {t("intro.titleItalic")}
              </span>
            </h2>
            <p className="mt-6 max-w-sm text-[1.0625rem] font-normal leading-relaxed text-charcoal/75">
              {t("intro.body")}
            </p>

            <Link href={EVENTS_INTRO.href} className="group mt-8 inline-flex items-center gap-2.5">
              <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                {t("intro.cta")}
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
            </Link>
          </header>

          <ul className="grid gap-x-7 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
            {EVENTS.map((e) => (
              <li key={e.slug}>
                <Card event={e} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Card({ event: e }: { event: EventCard }) {
  const t = useTranslations("events");
  return (
    <Link href={e.href} className="group relative block">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Frame
          slug={e.media}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 45vw, 26vw"
          className="transition-transform duration-[900ms] group-hover:scale-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-0 transition-opacity duration-[900ms] group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(to top, rgba(23,58,42,0.5) 0%, rgba(23,58,42,0.1) 45%, rgba(23,58,42,0) 70%)",
          }}
        />

        {/* Date badge. Two states — a real date, or an honest "dates TBC". */}
        {e.kind === "event" && (
          <span
            className={[
              "absolute left-4 top-4 flex flex-col items-center justify-center px-3 py-2 text-center",
              e.date ? "bg-ivory" : "bg-ivory/92",
            ].join(" ")}
          >
            {e.date ? (
              <>
                <span className="font-serif text-2xl font-semibold leading-none text-forest">
                  {e.date.day}
                </span>
                <span className="label mt-1 text-[0.625rem] text-turmeric">{e.date.month}</span>
              </>
            ) : (
              <span className="label text-[0.625rem] leading-tight text-moss">
                {t("badgeDates")}
                <br />
                {t("badgeTbc")}
              </span>
            )}
          </span>
        )}
      </div>

      <div className="relative pt-4">
        <h3
          className="font-serif text-[1.5rem] font-medium leading-tight text-forest transition-transform duration-[700ms] group-hover:-translate-y-[3px]"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        >
          {e.kind === "stories" ? t("cards.travel-stories.title") : e.title}
        </h3>
        <p className="mt-1.5 text-[0.9375rem] font-normal leading-relaxed text-charcoal/75">
          {t(`cards.${e.slug}.summary`)}
        </p>
        {e.dateNote && (
          <p className="mt-2 text-[0.8125rem] font-normal italic text-moss/80">{t(e.dateNote)}</p>
        )}

        <span
          aria-hidden="true"
          className="absolute -bottom-3 left-0 h-[2px] w-full origin-left scale-x-0 bg-turmeric transition-transform duration-[800ms] group-hover:scale-x-100"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        />
      </div>
    </Link>
  );
}
