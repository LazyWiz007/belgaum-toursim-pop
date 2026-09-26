import { Link } from "@/i18n/navigation";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DESTINATIONS, taluks, cardImage, withPhotography } from "@/content/destinations";
import { STORY_ORDER, DEPARTMENT, DISTRICT_OFFICE, SOURCE_URL, SOURCE_READ } from "@/content/about";
import { Frame } from "@/components/media/Frame";
import { PageIntro } from "@/components/site/PageIntro";
import { STATE_OFFICIALS, DISTRICT_OFFICIALS } from "@/content/officials";
import { Portrait } from "@/components/about/Portrait";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { VineDivider, Pattern } from "@/components/ornament/Pattern";
import { ogImage } from "@/lib/og";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  const t = await getTranslations<"about">({ locale, namespace: "about" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/about"),
    openGraph: { images: [{ url: ogImage("belagavi-city") }] },
  };
}

/**
 * Two halves, deliberately in this order.
 *
 * First the district — the story the department tells on its own site, which
 * the 2024 PDF (a table of visitor counts) does not contain at all.
 *
 * Then the provenance: where every fact here comes from and what is still
 * missing. On a government site that second half is not boilerplate; it is
 * what makes the first half trustworthy.
 */
export default async function AboutPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);

  const t = await getTranslations("about");

  const official = DESTINATIONS.filter((d) => d.sourced).length;
  const pictured = DESTINATIONS.filter((d) => cardImage(d)).length;
  const highRes = withPhotography().length;
  const rankable = DESTINATIONS.filter(
    (d) => d.coords && d.coordsConfidence !== "taluk-only",
  ).length;
  const totalVisitors = DESTINATIONS.reduce((s, d) => s + (d.annualVisitors ?? 0), 0);

  const facts = [
    { n: official.toLocaleString("en-IN"), label: t("factList") },
    { n: String(taluks().length), label: t("factTaluks") },
    { n: totalVisitors.toLocaleString("en-IN"), label: t("factVisits") },
    { n: t("factAntiquityValue"), label: t("factAntiquity") },
  ];

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-20 pt-32 sm:px-8 sm:pt-40">
          <PageIntro eyebrow={t("eyebrow")} title={t("h1a")} titleItalic={t("h1b")} motif="arch">
            <p>{t("standfirst")}</p>
          </PageIntro>

          {/* flex-col-reverse on each pair: the term stays first in the DOM,
              where a definition list needs it, while the figure reads first
              on screen. The earlier version put an sr-only <dt> above a
              visible label, so screen readers heard the label twice. */}
          <dl className="mt-16 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse border-t border-sandstone/30 pt-5">
                <dt className="label mt-3 text-moss">{f.label}</dt>
                <dd className="font-serif text-[2rem] font-medium leading-none tabular-nums text-forest">
                  {f.n}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-hidden="true" className="relative h-[42vh] min-h-[18rem] overflow-hidden bg-forest sm:h-[54vh]">
        <div className="absolute inset-0 [&>picture]:block [&>picture]:h-full [&>picture]:w-full">
          <Frame slug="belagavi-city" sizes="100vw" />
        </div>
      </section>

      <section className="relative overflow-hidden bg-ivory">
        <Pattern
          name="lotus"
          opacity={0.04}
          className="pointer-events-none absolute -left-40 top-40 hidden w-[38rem] lg:block"
        />
        <div className="relative mx-auto max-w-[1600px] px-4 py-24 sm:px-8">
          <ul className="grid gap-x-14 gap-y-14 lg:grid-cols-2">
            {STORY_ORDER.map((k) => (
              <li key={k} className="border-t border-sandstone/30 pt-7">
                <h2 className="font-serif text-[1.75rem] font-medium leading-tight text-forest">
                  {t(`story.${k}.heading`)}
                </h2>
                <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                  {t(`story.${k}.body`)}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-14 max-w-2xl border-l-2 border-sandstone/40 pl-5 text-[0.875rem] leading-relaxed text-charcoal/55">
            {t.rich("provenanceNote", {
              date: SOURCE_READ,
              link: (chunks: ReactNode) => (
                <a
                  href={SOURCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-forest underline decoration-turmeric decoration-2 underline-offset-2 transition-colors hover:text-turmeric"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>

          <div className="mt-16 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { slug: "st-marys-church", cap: t("figChurch") },
              { slug: "tradition", cap: t("figFolk") },
              { slug: "handicrafts", cap: t("figCraft") },
            ].map((img) => (
              <figure key={img.slug}>
                <div className="mask-arch relative aspect-[4/3] overflow-hidden">
                  <Frame slug={img.slug} sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw" />
                </div>
                <figcaption className="label mt-4 text-moss">{img.cap}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Office-holders.
 
          Built from `content/officials.ts` as a real grid of images and text,
          NOT as the composite the client supplied. That file is one 900x496
          picture with the names baked into it: at 343px on a phone it scales
          to 0.38, which renders the designations about 5px tall. Baked-in
          text also ignores the site's text-size control, cannot be
          translated, cannot be searched, and gives a screen reader nothing.
          The portraits were cut out of it and the words retyped. */}
      <section aria-labelledby="officials-heading" className="bg-ivory">
        <div className="mx-auto max-w-[1600px] px-4 pb-24 sm:px-8">
          <VineDivider className="mb-20" />

          <h2
            id="officials-heading"
            className="max-w-3xl font-serif font-medium leading-[1.1] text-forest"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          >
            {t.rich("officeH2", {
              em: (chunks: ReactNode) => <span className="italic font-normal text-moss">{chunks}</span>,
            })}
          </h2>

          <div className="mt-14">
            <h3 className="label text-sandstone">{t("govtH3")}</h3>
            <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 sm:gap-x-8">
              {STATE_OFFICIALS.map((o) => (
                <li key={o.slug}>
                  <Portrait official={o} />
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-16">
            <h3 className="label text-sandstone">{t("districtOfficeH3")}</h3>
            <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 sm:gap-x-8">
              {DISTRICT_OFFICIALS.map((o) => (
                <li key={o.slug}>
                  <Portrait official={o} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-ivory">
        <div className="mx-auto max-w-[1600px] px-4 pb-28 sm:px-8">
          <VineDivider className="mb-20" />

          <h2
            className="max-w-3xl font-serif font-medium leading-[1.1] text-forest"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          >
            {t.rich("sourceH2", {
              em: (chunks: ReactNode) => <span className="italic font-normal text-moss">{chunks}</span>,
            })}
          </h2>

          <div className="mt-12 grid gap-14 lg:grid-cols-2">
            <div>
              <h3 className="font-serif text-[1.5rem] font-medium text-forest">{t("theSourceH3")}</h3>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                {t.rich("sourcePara1", {
                  em: (chunks: ReactNode) => <em>{chunks}</em>,
                })}
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                {t("sourcePara2")}
              </p>
            </div>

            <div>
              <h3 className="font-serif text-[1.5rem] font-medium text-forest">
                {t("notContainedH3")}
              </h3>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                {t.rich("gapsPara1", {
                  official,
                  strong: (chunks: ReactNode) => <strong className="font-semibold text-forest">{chunks}</strong>,
                })}
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                {t.rich("gapsPara2", {
                  rankable,
                  total: DESTINATIONS.length,
                  em: (chunks: ReactNode) => <em>{chunks}</em>,
                })}
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                {t("gapsPara3", {
                  pictured,
                  total: DESTINATIONS.length,
                  highRes,
                  remaining: DESTINATIONS.length - pictured,
                })}
              </p>
            </div>
          </div>

          <div className="mt-20 border-t border-sandstone/30 pt-10">
            <h3 className="font-serif text-[1.5rem] font-medium text-forest">{t("contactH3")}</h3>
            <p className="mt-4 max-w-2xl leading-relaxed text-charcoal/80">
              {t("publishedFor", { department: DEPARTMENT.name })}
            </p>
            <address className="mt-6 not-italic leading-relaxed text-charcoal/80">
              {DEPARTMENT.address}
              <span className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
                <a
                  href={DEPARTMENT.phoneHref}
                  className="label text-forest transition-colors hover:text-turmeric"
                >
                  {DEPARTMENT.phone}
                </a>
                <a
                  href={`mailto:${DEPARTMENT.email}`}
                  className="label text-forest transition-colors hover:text-turmeric"
                >
                  {DEPARTMENT.email}
                </a>
              </span>
            </address>
            <p className="mt-5 max-w-2xl text-[0.8125rem] leading-relaxed text-charcoal/50">
              {t("headOfficeNote")}
            </p>

            <div className="mt-10 border-t border-sandstone/30 pt-8">
              <p className="label text-moss">{t("forDistrictLabel")}</p>
              <p className="mt-3 max-w-2xl leading-relaxed text-charcoal/80">
                {DISTRICT_OFFICE.name}
              </p>
              <address className="mt-3 not-italic leading-relaxed text-charcoal/80">
                {DISTRICT_OFFICE.address}
                <span className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
                  <a
                    href={DISTRICT_OFFICE.phoneHref}
                    className="label text-forest transition-colors hover:text-turmeric"
                  >
                    {DISTRICT_OFFICE.phone}
                  </a>
                  <a
                    href={`mailto:${DISTRICT_OFFICE.email}`}
                    className="label text-forest transition-colors hover:text-turmeric"
                  >
                    {DISTRICT_OFFICE.email}
                  </a>
                </span>
              </address>
              <p className="mt-5 max-w-2xl text-[0.8125rem] leading-relaxed text-charcoal/50">
                {t.rich("districtSiteNote", {
                  date: SOURCE_READ,
                  link: (chunks: ReactNode) => (
                    <a
                      href={DISTRICT_OFFICE.site}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-forest underline decoration-turmeric decoration-2 underline-offset-2 transition-colors hover:text-turmeric"
                    >
                      {chunks}
                    </a>
                  ),
                })}
              </p>
            </div>
          </div>

          <div className="mt-16">
            <ToBeConfirmed
              items={[
                t("tbcHours"),
                t("tbcCredits"),
                t("tbcTagline"),
                t("tbcSeason"),
                t("tbcKannadaSource"),
                t("tbcKannadaReview"),
              ]}
            />
          </div>

          <Link href="/explore" className="group mt-14 inline-flex min-h-[44px] items-center gap-2.5">
            <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
              {t("browseAll", { count: DESTINATIONS.length })}
            </span>
            <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
              <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>
        </div>
      </section>
    </main>
  );
}
