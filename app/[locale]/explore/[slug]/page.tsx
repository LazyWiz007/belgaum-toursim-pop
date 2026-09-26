import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DESTINATIONS, bySlug, talukSlug, byTaluk } from "@/content/destinations";
import { mapsDirections, mapsPin, mapsSearch, TRAVEL_ASSUMPTIONS } from "@/lib/geo";
import { locationState, nearbyFor, sameTaluk, visitorRank } from "@/lib/relations";
import { ogImage } from "@/lib/og";
import { VineDivider } from "@/components/ornament/Pattern";
import { DestinationHero } from "@/components/explore/DestinationHero";
import { DestinationCard } from "@/components/explore/DestinationCard";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";
import { EnglishContentNotice } from "@/components/site/EnglishContentNotice";
import { videoFor } from "@/content/videos";
import { DestinationFilm } from "@/components/video/DestinationFilm";

/**
 * One destination.
 *
 * Statically generated, all 111. These pages do no I/O — they render from
 * modules already in memory, and the data only changes when `npm run content`
 * or `npm run geocode` runs, which is build time by definition.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return DESTINATIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams & { slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await localeOf(params);
  const d = bySlug(slug);
  if (!d) return {};

  const t = await getTranslations<"destination">({ locale, namespace: "destination" });

  // Two destinations are both called "Ramateertha" and the department lists
  // five in the district. The location is not decoration here — without it
  // the two pages are indistinguishable in a tab strip or a search result.
  // The photo-only entry has no taluk, so it falls back to the district
  // rather than to a bare name that collides with the official one.
  const title = d.taluk
    ? t("metaTitle", { name: d.name, taluk: d.taluk })
    : t("metaTitleNoTaluk", { name: d.name });

  return {
    title,
    description: d.summary,
    alternates: alternates(locale, `/explore/${d.slug}`),
    openGraph: {
      title,
      description: d.summary,
      type: "article",
      images: [{ url: ogImage(d.media) }],
    },
  };
}

export default async function DestinationPage({
  params,
}: {
  params: Promise<LocaleParams & { slug: string }>;
}) {
  const { slug } = await params;
  await enterLocale(params);

  const d = bySlug(slug);
  if (!d) notFound();

  const t = await getTranslations("destination");
  const tCommon = await getTranslations("common");
  const tPageIntro = await getTranslations("pageIntro");

  const where = locationState(d);
  const nearby = nearbyFor(d);
  const alsoHere = sameTaluk(d);
  const talukTotal = d.taluk ? byTaluk(d.taluk).length : 0;
  const rank = visitorRank(d);
  const video = videoFor(slug);

  /**
   * Structured data. `geo` is published ONLY for a real point.
   *
   * 44 destinations resolved to their taluk town centre. Publishing those as
   * this place's coordinates would put a wrong location into Google's index,
   * where it outlives any fix we make to the page.
   */
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: d.name,
    description: d.history ?? d.summary,
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: d.taluk ? `${d.taluk} Taluk, Belagavi District, Karnataka` : "Belagavi District, Karnataka",
    },
  };
  if (where === "point" && d.coords) {
    jsonLd.geo = { "@type": "GeoCoordinates", latitude: d.coords.lat, longitude: d.coords.lng };
  }

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <DestinationHero destination={d} />

      <section className="bg-ivory">
        <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-8 sm:py-24">
          <nav aria-label={tPageIntro("breadcrumb")} className="label text-moss">
            <Link href="/explore" className="transition-colors hover:text-turmeric">
              {tCommon("explore")}
            </Link>
            {d.taluk && (
              <>
                <span className="px-2 text-sandstone">/</span>
                <Link
                  href={`/explore/taluk/${talukSlug(d.taluk)}`}
                  className="transition-colors hover:text-turmeric"
                >
                  {d.taluk}
                </Link>
              </>
            )}
          </nav>

          {/* The caveat arrives BEFORE the description, not in a footnote.
              A page confers authority; the reader has to know what is and is
              not confirmed before they spend it. */}
          {!d.sourced && (
            <div className="mt-10 max-w-2xl border-l-2 border-sandstone/60 pl-5">
              <p className="label text-sandstone">{t("notInList")}</p>
              <p className="mt-3 leading-relaxed text-charcoal/80">
                {t("notInListBody")}
              </p>
              {/* `d.todo` is NOT rendered. The paragraph above is the part a
                  visitor needs — this place is outside the official list, so
                  treat the description as limited. `todo` is our own note of
                  what to ask the department ("confirm name and location"),
                  which is an internal ticket and read as one. Kept in the
                  data as the record; see `content/destinations.ts`. */}
            </div>
          )}

          {/* The department's paragraph, as the editorial hero of the page. */}
          <div className="mt-12">
            <p
              className="font-serif font-normal text-charcoal"
              style={{
                fontSize: "clamp(1.25rem, 2.2vw, 1.6rem)",
                lineHeight: 1.65,
                // The longest description is 1,305 characters. At 34ch that
                // becomes a column of poetry, so long text gets a wider measure.
                maxWidth: (d.history ?? d.summary).length > 800 ? "46ch" : "34ch",
              }}
            >
              {d.history ?? d.summary}
            </p>
            <EnglishContentNotice />
            {d.sourced && (
              <p className="mt-6 max-w-xl text-[0.8125rem] leading-relaxed text-charcoal/50">
                {t("sourceNote")}
              </p>
            )}
          </div>

          {/* ── Where this is ─────────────────────────────────────────────
              Three states. A button saying "Directions" that delivers someone
              to a taluk town 18 km from the place is the worst thing this
              site could do, so the label changes with the confidence. */}
          <div className="mt-16 border-t border-sandstone/30 pt-10">
            <h2 className="label text-moss">{t("whereThisIs")}</h2>

            {where === "point" && d.coords && (
              <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a
                  href={mapsDirections(d.coords)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[44px] items-center gap-2.5"
                >
                  <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                    {t("directions")}
                  </span>
                  <Arrow />
                </a>
                <a
                  href={mapsPin(d.coords)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[44px] items-center gap-2.5"
                >
                  <span className="label text-moss transition-colors duration-500 group-hover:text-forest">
                    {t("openInMaps")}
                  </span>
                </a>
              </div>
            )}

            {where !== "point" && (
              <div className="mt-5 max-w-xl">
                <p className="leading-relaxed text-charcoal/75">
                  {where === "taluk-only"
                    ? t("talukOnlyNote", { taluk: d.taluk! })
                    : t("noCoordsNote")}
                </p>
                <a
                  href={mapsSearch(
                    d.taluk ? `${d.name}, ${d.taluk}, Belagavi` : `${d.name}, Belagavi, Karnataka`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-4 inline-flex min-h-[44px] items-center gap-2.5"
                >
                  <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                    {t("searchMaps")}
                  </span>
                  <Arrow />
                </a>
              </div>
            )}
          </div>

          {/* ── Nearby ──────────────────────────────────────────────────── */}
          {nearby.length > 0 && (
            <div className="mt-16 border-t border-sandstone/30 pt-10">
              <h2 className="font-serif text-[1.75rem] font-medium text-forest">{t("nearby")}</h2>
              <ul className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                {nearby.map((p) => (
                  <li key={p.destination.slug}>
                    <Link href={`/explore/${p.destination.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-sandstone/25 py-3">
                      <span>
                        <span className="font-serif text-[1.25rem] text-forest transition-colors duration-500 group-hover:text-turmeric">
                          {p.destination.name}
                        </span>
                        {p.destination.taluk && (
                          <span className="label ml-3 text-moss/70">{p.destination.taluk}</span>
                        )}
                      </span>
                      <span className="label shrink-0 tabular-nums text-sandstone">
                        {t("distance", { km: p.roadKm, minutes: p.driveMinutes })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-2xl text-[0.8125rem] leading-relaxed text-charcoal/50">
                {t("nearbyNote", {
                  roadFactor: TRAVEL_ASSUMPTIONS.ROAD_FACTOR,
                  speed: TRAVEL_ASSUMPTIONS.AVERAGE_SPEED_KMH,
                })}
              </p>
            </div>
          )}

          {/* ── The department's film, where there is one ────────────────
              Only 8 of the channel's 52 videos are mapped to a destination,
              because only 8 matched a name or alias outright. The rest wait
              on the department's confirmation rather than a guess — see
              `content/videos.ts`. */}
          {video && <DestinationFilm video={video} />}

          {/* ── Visitor rank ─────────────────────────────────────────────
              Real, sourced, comparative, and available nowhere else. */}
          {rank && (
            <div className="mt-16 border-t border-sandstone/30 pt-10">
              <p className="max-w-3xl font-serif text-[1.375rem] leading-relaxed text-forest sm:text-[1.5rem]">
                {t.rich("rankSentence", {
                  ordinal: (chunks: ReactNode) => <span className="text-turmeric">{chunks}</span>,
                  rank: rank.rank,
                  of: rank.of,
                  visitors: rank.visitors.toLocaleString("en-IN"),
                  total: rank.districtTotal.toLocaleString("en-IN"),
                })}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── Also in this taluk ──────────────────────────────────────────
          The workhorse: for the 69 destinations we cannot rank by distance,
          this is the only relational block on the page. */}
      {alsoHere.length > 0 && d.taluk && (
        <section className="bg-ivory">
          <div className="mx-auto max-w-[1600px] px-4 pb-28 sm:px-8">
            <VineDivider className="mb-16" />
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="font-serif text-[2rem] font-medium text-forest sm:text-[2.5rem]">
                {t.rich("alsoIn", {
                  taluk: d.taluk,
                  em: (chunks: ReactNode) => <span className="italic font-normal text-moss">{chunks}</span>,
                })}
              </h2>
              <Link
                href={`/explore/taluk/${talukSlug(d.taluk)}`}
                className="group inline-flex items-center gap-2.5"
              >
                <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                  {t("allPlacesIn", { count: talukTotal, taluk: d.taluk })}
                </span>
                <Arrow />
              </Link>
            </div>

            <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 sm:gap-x-7 sm:gap-y-14 lg:grid-cols-3">
              {alsoHere.slice(0, 3).map((o, i) => (
                <li key={o.slug}>
                  <DestinationCard
                    destination={o}
                    index={i}
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 46vw, 31vw"
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}

function Arrow() {
  return (
    <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
      <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
