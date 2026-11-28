"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { taluks, talukSlug } from "@/content/destinations";
import { PUBLICATIONS } from "@/content/publications";
import { DISTRICT_OFFICE } from "@/content/about";
import {
  DISTRICT_ADMIN,
  TOURISM_BOARD,
  STATUTORY,
  type OfficialLink,
} from "@/content/official-links";
import { openAsk } from "@/lib/ask-bus";

/**
 * One Plan Your Trip link, resolved by the server.
 *
 * The labels live in the `planPages` namespace, which is server-only — it
 * carries the five pages' whole copy, and this is a client component. Rather
 * than pull that namespace into the browser for five headings, the layout
 * resolves them and passes them down, the same way it passes the search index.
 */
export type PlanLink = { slug: string; label: string };

/**
 * The footer.
 *
 * Its real job is the taluk column: thirteen internal links to the taluk
 * pages on every page of the site, which is what makes 111 destination pages
 * reachable in two clicks from anywhere.
 *
 * It carries the DISTRICT office's contact details, not the statewide head
 * office — a visitor to Belagavi needs the people in Belagavi. Both are
 * published by the department (belagavitourism.com and karnatakatourism.org
 * respectively); neither is invented. Until those were found this column was
 * deliberately empty rather than filled with a plausible number, which is
 * the rule that matters here.
 *
 * Still absent: social links and a newsletter, for want of anything real to
 * point at.
 *
 * ── EVERY LINK HERE IS `prefetch={false}` ───────────────────────────────
 *
 * Next prefetches a `<Link>` when it scrolls into view. This footer is on
 * every page and holds about twenty-three of them — thirteen taluks alone —
 * so reaching the bottom of any page fired twenty-three RSC requests for
 * pages the visitor had not asked for. Measured on the homepage: 28
 * prefetches, 626 KB, on top of 82 total requests.
 *
 * On Vercel each of those is a billable CDN request, and a footer link is
 * close to the least likely thing on a page to be clicked — it is there so
 * the taluks are reachable and crawlable, not because anyone is about to
 * open all thirteen. The nav keeps its prefetch: three links, high intent.
 */
export function Footer({ planLinks }: { planLinks: PlanLink[] }) {
  const list = taluks();
  const tF = useTranslations("footer");
  const tAsk = useTranslations("ask");
  const tFilters = useTranslations("filters");
  const tC = useTranslations("common");

  return (
    <footer className="bg-forest text-ivory">
      <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-8 sm:py-24">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_1.6fr_1fr_1fr]">
          <div>
            {/* No ivory plate any more: the tourism wordmark needed one to
                stay legible on forest, but the emblem is transparent and
                reads cleanly straight onto it. The two lines beneath still
                carry "Government of Karnataka" and "Department of Tourism"
                in words, which is where that attribution lives now. */}
            <img
              src="/brand/district-emblem.png"
              alt={tC("emblemAlt")}
              width={147}
              height={127}
              className="h-16 w-auto"
            />
            <p className="label mt-6 text-ivory/70">{tF("government")}</p>
            <p className="label mt-1 text-ivory/70">{tF("department")}</p>
            <p className="mt-4 font-serif text-[1.5rem] leading-tight text-warm">
              {tF("wordmark")}
            </p>

            <address className="mt-6 not-italic text-[0.875rem] leading-relaxed text-ivory/65">
              {DISTRICT_OFFICE.address}
              <span className="mt-3 flex flex-col gap-1.5">
                <a
                  href={DISTRICT_OFFICE.phoneHref}
                  className="transition-colors duration-500 hover:text-warm"
                >
                  {DISTRICT_OFFICE.phone}
                </a>
                <a
                  href={`mailto:${DISTRICT_OFFICE.email}`}
                  className="break-all transition-colors duration-500 hover:text-warm"
                >
                  {DISTRICT_OFFICE.email}
                </a>
              </span>
            </address>
          </div>

          <nav aria-label={tF("taluksNav")}>
            <h2 className="label text-warm">{tF("taluksHeading")}</h2>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {list.map((entry) => (
                <li key={entry.taluk}>
                  <Link
                    prefetch={false}
                    href={`/explore/taluk/${talukSlug(entry.taluk)}`}
                    className="inline-flex items-baseline gap-2 text-[0.9375rem] text-ivory/80 transition-colors duration-500 hover:text-warm"
                  >
                    {entry.taluk}
                    <span className="label tabular-nums text-ivory/35">{entry.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
                    prefetch={false}
              href="/explore"
              className="label mt-6 inline-block text-warm transition-colors hover:text-ivory"
            >
              {tFilters("allPlaces")} →
            </Link>
          </nav>

          <nav aria-label={tF("planNav")}>
            {/* A link, not just a heading: this is the only thing pointing at
                `/plan` now that the header does not. */}
            <h2 className="label text-warm">
              <Link
                    prefetch={false}
                href="/plan"
                className="transition-colors duration-500 hover:text-turmeric"
              >
                {tF("planHeading")}
              </Link>
            </h2>
            <ul className="mt-5 space-y-2.5">
              {planLinks.map((l) => (
                <li key={l.slug}>
                  <Link
                    prefetch={false}
                    href={`/plan/${l.slug}`}
                    className="text-[0.9375rem] text-ivory/80 transition-colors duration-500 hover:text-warm"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={tF("aboutNav")}>
            <h2 className="label text-warm">{tF("theDistrict")}</h2>
            <ul className="mt-5 space-y-2.5">
              {[
                { href: "/heritage", label: tF("heritage") },
                { href: "/events", label: tF("events") },
                { href: "/stories", label: tF("stories") },
                { href: "/about", label: tF("aboutSite") },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    prefetch={false}
                    href={l.href}
                    className="text-[0.9375rem] text-ivory/80 transition-colors duration-500 hover:text-warm"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-5 space-y-2.5 border-t border-ivory/15 pt-5">
              {PUBLICATIONS.map((p) => (
                <li key={p.slug}>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[0.9375rem] text-ivory/80 transition-colors duration-500 hover:text-warm"
                  >
                    {p.title}
                    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M4 2h6v6M10 2L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    {/* The mark is `aria-hidden`, so without this a screen
                        reader hears only the title and gets no warning that
                        the link leaves the site. Every other outbound link
                        in this footer says so. */}
                    <span className="sr-only">{tF("pdfDriveNote")}</span>
                  </a>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => openAsk()}
              className="label mt-6 text-warm transition-colors hover:text-ivory"
            >
              {tAsk("pill")} →
            </button>
          </nav>
        </div>

        {/* The official portal band.
 
            A government tourism site is expected to reach its own
            administration and the board above it, and to carry the statutory
            pages. Every URL here was read off the department's own footer
            and checked; see `content/official-links.ts` for what was
            deliberately left out and why. */}
        <div className="mt-16 grid gap-10 border-t border-ivory/15 pt-12 sm:grid-cols-2">
          <nav aria-label={tF("districtAdminNav")}>
            <h2 className="label text-warm">{tF("districtAdmin")}</h2>
            <ul className="mt-5 space-y-2.5">
              {DISTRICT_ADMIN.map((l) => (
                <li key={l.href}>
                  <External link={l} />
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={tF("ktb")}>
            <h2 className="label text-warm">{tF("ktb")}</h2>
            <ul className="mt-5 space-y-2.5">
              {TOURISM_BOARD.map((l) => (
                <li key={l.href}>
                  <External link={l} />
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-16 border-t border-ivory/15 pt-8">
          <nav aria-label={tF("termsNav")}>
            <ul className="flex flex-wrap gap-x-7 gap-y-1">
              {STATUTORY.map((l) => (
                <li key={l.href}>
                  <External link={l} className="label" />
                </li>
              ))}
            </ul>
          </nav>

          <p className="mt-8 max-w-3xl text-[0.8125rem] leading-relaxed text-ivory/50">
            {tF("footnote")}
          </p>
          <p className="label mt-6 text-ivory/45">
            © {tF("government")} · {tF("copyright")}
          </p>
        </div>
      </div>
    </footer>
  );
}

/**
 * One outbound link to an official portal.
 *
 * Every one of these leaves the site, and on a government page that should
 * never be a surprise — so each carries the mark, opens in a new tab, and
 * says so to a screen reader. `noopener noreferrer` is not optional on
 * `target="_blank"`: without it the opened page gets a handle on ours.
 */
function External({ link, className = "" }: { link: OfficialLink; className?: string }) {
  const tC = useTranslations("common");
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-[30px] items-center gap-1.5 text-ivory/80 transition-colors duration-500 hover:text-warm ${
        className || "text-[0.9375rem]"
      }`}
    >
      {link.label}
      <svg width="9" height="9" viewBox="0 0 12 12" fill="none" aria-hidden="true" className="shrink-0 opacity-70">
        <path d="M4 2h6v6M10 2L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="sr-only">
        {link.note ? tC("opensNewTabWithNote", { note: link.note }) : tC("opensNewTab")}
      </span>
    </a>
  );
}
