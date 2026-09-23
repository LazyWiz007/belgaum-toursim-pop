import Link from "next/link";
import type { Metadata } from "next";
import { DESTINATIONS, taluks, cardImage, withPhotography } from "@/content/destinations";
import { STORY, DEPARTMENT, DISTRICT_OFFICE, SOURCE_URL, SOURCE_READ } from "@/content/about";
import { Frame } from "@/components/media/Frame";
import { PageIntro } from "@/components/site/PageIntro";
import { STATE_OFFICIALS, DISTRICT_OFFICIALS } from "@/content/officials";
import { Portrait } from "@/components/about/Portrait";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { VineDivider, Pattern } from "@/components/ornament/Pattern";
import { ogImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "About",
  description:
    "Belagavi — once Venugrama, the bamboo village — where Karnataka meets Maharashtra and Goa. The district's story, and where this site's information comes from.",
  alternates: { canonical: "/about" },
  openGraph: { images: [{ url: ogImage("belagavi-city") }] },
};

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
export default function AboutPage() {
  const official = DESTINATIONS.filter((d) => d.sourced).length;
  const pictured = DESTINATIONS.filter((d) => cardImage(d)).length;
  const highRes = withPhotography().length;
  const rankable = DESTINATIONS.filter(
    (d) => d.coords && d.coordsConfidence !== "taluk-only",
  ).length;
  const totalVisitors = DESTINATIONS.reduce((s, d) => s + (d.annualVisitors ?? 0), 0);

  const facts = [
    { n: official.toLocaleString("en-IN"), label: "places in the department's 2024 list" },
    { n: String(taluks().length), label: "taluks in the district" },
    { n: totalVisitors.toLocaleString("en-IN"), label: "visits recorded across 2024" },
    { n: "2nd c. AD", label: "earliest recorded antiquity" },
  ];

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-20 pt-32 sm:px-8 sm:pt-40">
          <PageIntro eyebrow="About" title="Venugrama," titleItalic="the bamboo village" motif="arch">
            <p>
              Belagavi is among the oldest cities in Karnataka and the largest
              in area — a district where the state meets Maharashtra and Goa,
              and has taken something from both.
            </p>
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
            {STORY.map((s) => (
              <li key={s.heading} className="border-t border-sandstone/30 pt-7">
                <h2 className="font-serif text-[1.75rem] font-medium leading-tight text-forest">
                  {s.heading}
                </h2>
                <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">{s.body}</p>
              </li>
            ))}
          </ul>

          <p className="mt-14 max-w-2xl border-l-2 border-sandstone/40 pl-5 text-[0.875rem] leading-relaxed text-charcoal/55">
            The district&rsquo;s story above is drawn from the Department of
            Tourism&rsquo;s own pages at{" "}
            <a
              href={SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-forest underline decoration-turmeric decoration-2 underline-offset-2 transition-colors hover:text-turmeric"
            >
              karnatakatourism.org
            </a>
            , read on {SOURCE_READ}.
          </p>

          <div className="mt-16 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { slug: "st-marys-church", cap: "St. Mary's Church, Belagavi" },
              { slug: "tradition", cap: "Folk performers in the district" },
              { slug: "handicrafts", cap: "Hand-woven craft from Belagavi" },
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
            Under whose
            <span className="italic font-normal text-moss"> office</span>
          </h2>

          <div className="mt-14">
            <h3 className="label text-sandstone">Government of Karnataka</h3>
            <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 sm:gap-x-8">
              {STATE_OFFICIALS.map((o) => (
                <li key={o.slug}>
                  <Portrait official={o} />
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-16">
            <h3 className="label text-sandstone">District Administration and Tourism Department, Belagavi</h3>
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
            Where this
            <span className="italic font-normal text-moss"> comes from</span>
          </h2>

          <div className="mt-12 grid gap-14 lg:grid-cols-2">
            <div>
              <h3 className="font-serif text-[1.5rem] font-medium text-forest">The source</h3>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                Every destination on this site comes from one document: the
                Department of Tourism&rsquo;s <em>List of Tourist Places, Belagavi
                District</em>, January to December 2024. Each description is
                reproduced as the department wrote it, and the visitor figures
                are theirs.
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                Where we hold a photograph of somewhere that list does not
                cover, it is published with a notice saying so, and the
                assistant is instructed not to state history, dates or timings
                for it.
              </p>
            </div>

            <div>
              <h3 className="font-serif text-[1.5rem] font-medium text-forest">
                What it does not contain
              </h3>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                The list records{" "}
                <strong className="font-semibold text-forest">
                  no opening hours and no entry fees
                </strong>
                , for any of the {official} places. Neither this site nor Ask
                Belagavi will state any, because getting that wrong sends
                someone on a long drive for nothing.
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                Coordinates are the second gap. We hold a reliable point for{" "}
                {rankable} of {DESTINATIONS.length} places; for the rest the
                geocoder could only resolve the taluk town, which is not the
                place. Those pages offer a Maps <em>search</em> rather than
                directions, and are excluded from distance rankings entirely.
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
                {pictured} of {DESTINATIONS.length} places carry a photograph.
                Most come from the department&rsquo;s own list, which prints a
                picture beside each entry; those are small, so they appear on
                cards but not as full-width banners. {highRes} have
                high-resolution photography of their own. The remaining{" "}
                {DESTINATIONS.length - pictured} are published as typeset
                entries rather than left out.
              </p>
            </div>
          </div>

          <div className="mt-20 border-t border-sandstone/30 pt-10">
            <h3 className="font-serif text-[1.5rem] font-medium text-forest">Contact</h3>
            <p className="mt-4 max-w-2xl leading-relaxed text-charcoal/80">
              This site is published for the {DEPARTMENT.name}.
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
              Head office details as published at karnatakatourism.org.
            </p>

            <div className="mt-10 border-t border-sandstone/30 pt-8">
              <p className="label text-moss">For the district itself</p>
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
                From the district&rsquo;s own site,{" "}
                <a
                  href={DISTRICT_OFFICE.site}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-forest underline decoration-turmeric decoration-2 underline-offset-2 transition-colors hover:text-turmeric"
                >
                  belagavitourism.com
                </a>
                , read on {SOURCE_READ}.
              </p>
            </div>
          </div>

          <div className="mt-16">
            <ToBeConfirmed
              items={[
                "Opening hours and entry fees for the listed places.",
                "Photography credits and licensing for the images used on this site.",
                "Confirmation of the tagline “Land of Living Stories”, which came from a reference layout rather than from the department.",
                "Which season is correct: the department's Belagavi page says November to February, its practical-advice panel says October to March.",
                "The SOURCE document behind the Kannada PDF — Word, InDesign or whatever it was made from. The published PDF's text extracts corrupted (character mapping, not spacing: ಕಪಿಲೇಶ್ವರ comes out as ಕಪಿಲೆೀಶವ ರ), so the department's own Kannada cannot be reused from it.",
                "A native Kannada reader to check the interface translations, which were written without one.",
              ]}
            />
          </div>

          <Link href="/explore" className="group mt-14 inline-flex min-h-[44px] items-center gap-2.5">
            <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
              Browse all {DESTINATIONS.length} places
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
