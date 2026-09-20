import { PUBLICATIONS, PUBLICATIONS_INTRO } from "@/content/publications";
import { Frame } from "@/components/media/Frame";
import { VineDivider, Pattern } from "@/components/ornament/Pattern";

/**
 * The department's two publications.
 *
 * Both open on the department's own Drive rather than being mirrored here —
 * see `content/publications.ts`. The links are external and say so, because
 * a visitor clicking "Download the guide" on a government site should not be
 * surprised by where it takes them.
 */
export function Publications() {
  return (
    <section
      id="publications"
      aria-labelledby="publications-heading"
      className="relative overflow-hidden bg-ivory"
    >
      <Pattern
        name="medallion"
        opacity={0.04}
        className="pointer-events-none absolute -left-40 top-32 hidden w-[38rem] lg:block"
      />

      <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-4 sm:px-8 sm:pb-36">
        <VineDivider className="mb-16 sm:mb-20" />

        <header className="max-w-3xl">
          <p className="label text-moss">{PUBLICATIONS_INTRO.eyebrow}</p>
          <h2
            id="publications-heading"
            className="mt-4 font-serif font-medium leading-[1.08] text-forest"
            style={{ fontSize: "clamp(2.5rem, 5.2vw, 4rem)" }}
          >
            {PUBLICATIONS_INTRO.title}
            <span className="block italic font-normal text-moss">
              {PUBLICATIONS_INTRO.titleItalic}
            </span>
          </h2>
          <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-charcoal/75">
            {PUBLICATIONS_INTRO.body}
          </p>
        </header>

        <ul className="mt-16 grid gap-x-10 gap-y-16 lg:grid-cols-2">
          {PUBLICATIONS.map((p) => (
            <li key={p.slug}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
              >
                {/* The plate, not the arch. These are the only two landscape frames on
                    the page and the arch had to be squashed flat to fit them; see
                    `.clip-plate` in globals.css. */}
                <div className="clip-plate relative aspect-[16/10] overflow-hidden bg-forest/5">
                  <Frame
                    slug={p.media}
                    sizes="(max-width: 1024px) 92vw, 46vw"
                    className="transition-transform duration-[900ms] group-hover:scale-[1.05]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[900ms] group-hover:opacity-100"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(23,58,42,0.5) 0%, rgba(23,58,42,0) 60%)",
                    }}
                  />
                </div>

                <p className="label mt-6 text-sandstone">{p.kicker}</p>
                <h3 className="mt-2.5 font-serif text-[1.75rem] font-medium leading-tight text-forest transition-colors duration-500 group-hover:text-turmeric sm:text-[2rem]">
                  {p.title}
                </h3>
                <p className="mt-3 max-w-xl leading-relaxed text-charcoal/75">{p.blurb}</p>

                {p.contents && (
                  <ul className="mt-5 max-w-xl space-y-2">
                    {p.contents.map((c) => (
                      <li key={c} className="flex gap-3 text-[0.9375rem] leading-relaxed text-charcoal/70">
                        <span aria-hidden="true" className="mt-[0.6em] h-px w-4 shrink-0 bg-turmeric" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <span className="mt-7 inline-flex min-h-[44px] items-center gap-2.5">
                  <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                    {p.cta}
                  </span>
                  {/* External-link mark: these leave the site for the
                      department's Drive, and that should not be a surprise. */}
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true" className="text-turmeric">
                    <path d="M4 2h6v6M10 2L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                  <span className="sr-only">(opens on Google Drive, in a new tab)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-16 max-w-2xl border-l-2 border-sandstone/40 pl-5 text-[0.875rem] leading-relaxed text-charcoal/55">
          Both publications are the District Administration and Tourism
          Department&rsquo;s own, hosted on the department&rsquo;s Drive. They open in
          a new tab and are not mirrored here, so whatever the department
          publishes is what you get.
        </p>
      </div>
    </section>
  );
}
