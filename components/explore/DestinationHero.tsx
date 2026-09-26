import { getTranslations } from "next-intl/server";
// next-intl's Link, not next/link: main added this back-link on a single-locale
// branch, where a bare href was fine. Here it would send a /kn visitor to the
// English taluk page.
import { Link } from "@/i18n/navigation";
import { talukSlug, type Destination } from "@/content/destinations";
import { Frame } from "@/components/media/Frame";
import { Pattern, MOTIF_CYCLE } from "@/components/ornament/Pattern";
import { distanceHint } from "@/lib/relations";
import { AskAbout } from "./AskAbout";

/**
 * The banner on a destination page — one component, two grounds.
 *
 * A place we hold no photograph of does not get a degraded version of this
 * page. It gets the same page with ink behind the type instead of light. The
 * treatment is lifted from `PlanYourTrip`'s full-bleed forest band, which is
 * already shipped and proven against this palette.
 */
export async function DestinationHero({ destination: d }: { destination: Destination }) {
  const hint = distanceHint(d);
  // Stable per slug, so a page always shows the same motif.
  const motif = MOTIF_CYCLE[d.slug.length % MOTIF_CYCLE.length];
  const t = await getTranslations("explore");
  const tCommon = await getTranslations("common");

  return (
    <section className="relative isolate overflow-hidden bg-forest">
      {d.media ? (
        <>
          <div className="absolute inset-0 [&>picture]:block [&>picture]:h-full [&>picture]:w-full">
            <Frame slug={d.media} sizes="100vw" priority />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(14,34,25,0.92) 0%, rgba(14,34,25,0.62) 42%, rgba(14,34,25,0.3) 72%, rgba(14,34,25,0.35) 100%)",
            }}
          />
        </>
      ) : (
        <Pattern
          name={motif}
          opacity={0.06}
          className="pointer-events-none absolute -right-32 -top-24 w-[46rem]"
        />
      )}

      <div className="relative mx-auto flex max-w-[1600px] flex-col gap-10 px-4 pb-16 pt-40 sm:px-8 sm:pb-20 sm:pt-48 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          {/* The way out, where the reader actually lands.
 
              A breadcrumb already sits further down the page, but this hero
              is full-bleed with `pt-40`, so on arrival there is nothing
              visible to leave by — you have to scroll past the photograph to
              find it. This is the same destination, put where it is needed.
 
              A real link, not `history.back()`: it works when the page was
              opened cold from search or a shared URL, it can be
              middle-clicked, and a crawler can follow it. `back()` on a
              first page view leaves the site entirely. */}
          <Link
            href={d.taluk ? `/explore/taluk/${talukSlug(d.taluk)}` : "/explore"}
            className="group -ml-1 mb-6 inline-flex min-h-11 items-center gap-2.5 pr-2
                       text-ivory/85 transition-colors duration-500 hover:text-warm"
            style={{ textShadow: d.media ? "0 1px 14px rgba(10,24,17,0.9)" : undefined }}
          >
            <svg
              width="15"
              height="10"
              viewBox="0 0 15 10"
              fill="none"
              aria-hidden="true"
              className="shrink-0 transition-transform duration-500 group-hover:-translate-x-1"
              style={{ transitionTimingFunction: "var(--ease-cine)" }}
            >
              <path d="M5 1L1 5l4 4M1 5h13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <span className="label">
              {d.taluk ? t("backToTaluk", { taluk: d.taluk }) : t("backToAll")}
            </span>
          </Link>

          <p className="label text-warm">
            {d.taluk ? t("talukKicker", { taluk: d.taluk }) : tCommon("district")}
            {d.officialCategory ? ` · ${d.officialCategory}` : ""}
          </p>

          <h1
            className="mt-4 font-serif font-medium leading-[1.04] text-ivory"
            style={{
              fontSize: "clamp(2.75rem, 7vw, 5.5rem)",
              textShadow: d.media ? "0 2px 28px rgba(10,24,17,0.75)" : "none",
            }}
          >
            {d.name}
          </h1>

          {/* The department's own words, hoisted somewhere scannable. */}
          {hint && <p className="label mt-6 text-ivory/70">{hint}</p>}

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <AskAbout name={d.name} taluk={d.taluk} />
          </div>
        </div>

        {d.annualVisitors !== null && (
          <div className="shrink-0 lg:text-right">
            <p
              className="font-serif font-medium leading-none tabular-nums text-warm"
              style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
            >
              {d.annualVisitors.toLocaleString("en-IN")}
            </p>
            <p className="label mt-2 text-ivory/65">{t("heroVisitors")}</p>
          </div>
        )}
      </div>
    </section>
  );
}
