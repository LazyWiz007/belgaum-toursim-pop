"use client";

import Link from "next/link";
import { taluks, talukSlug } from "@/content/destinations";
import { PLAN_PAGES, PLAN_ORDER } from "@/content/plan-pages";
import { PUBLICATIONS } from "@/content/publications";
import { DISTRICT_OFFICE } from "@/content/about";
import {
  DISTRICT_ADMIN,
  TOURISM_BOARD,
  STATUTORY,
  type OfficialLink,
} from "@/content/official-links";
import { openAsk } from "@/lib/ask-bus";
import { useLang } from "./LanguageProvider";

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
 */
export function Footer() {
  const list = taluks();
  const { lang, t } = useLang();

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
              alt="Government of Karnataka"
              width={147}
              height={127}
              className="h-16 w-auto"
            />
            <p className="label mt-6 text-ivory/70">{t("footer.government")}</p>
            <p className="label mt-1 text-ivory/70">{t("footer.department")}</p>
            <p className="mt-4 font-serif text-[1.5rem] leading-tight text-warm">
              Belagavi District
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

          <nav aria-label="Taluks">
            <h2 className="label text-warm">{t("footer.exploreByTaluk")}</h2>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {list.map((t) => (
                <li key={t.taluk}>
                  <Link
                    href={`/explore/taluk/${talukSlug(t.taluk)}`}
                    className="inline-flex items-baseline gap-2 text-[0.9375rem] text-ivory/80 transition-colors duration-500 hover:text-warm"
                  >
                    {t.taluk}
                    <span className="label tabular-nums text-ivory/35">{t.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/explore"
              className="label mt-6 inline-block text-warm transition-colors hover:text-ivory"
            >
              {t("common.allPlaces")} →
            </Link>
          </nav>

          <nav aria-label="Plan your trip">
            {/* A link, not just a heading: this is the only thing pointing at
                `/plan` now that the header does not. */}
            <h2 className="label text-warm">
              <Link
                href="/plan"
                className="transition-colors duration-500 hover:text-turmeric"
              >
                {t("footer.plan")}
              </Link>
            </h2>
            <ul className="mt-5 space-y-2.5">
              {PLAN_ORDER.map((slug) => (
                <li key={slug}>
                  <Link
                    href={`/plan/${slug}`}
                    className="text-[0.9375rem] text-ivory/80 transition-colors duration-500 hover:text-warm"
                  >
                    {PLAN_PAGES[slug].title} {PLAN_PAGES[slug].titleItalic}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="About this site">
            <h2 className="label text-warm">{t("footer.theDistrict")}</h2>
            <ul className="mt-5 space-y-2.5">
              {[
                { href: "/heritage", label: "Heritage" },
                { href: "/events", label: "Events" },
                { href: "/stories", label: "Stories" },
                { href: "/about", label: "About this site" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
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
                    <span className="sr-only">(PDF, opens on Google Drive in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => openAsk()}
              className="label mt-6 text-warm transition-colors hover:text-ivory"
            >
              {t("common.askBelagavi")} →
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
          <nav aria-label="District administration">
            <h2 className="label text-warm">District Administration</h2>
            <ul className="mt-5 space-y-2.5">
              {DISTRICT_ADMIN.map((l) => (
                <li key={l.href}>
                  <External link={l} />
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Karnataka Tourism Board">
            <h2 className="label text-warm">Karnataka Tourism Board</h2>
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
          <nav aria-label="Terms, privacy and feedback">
            <ul className="flex flex-wrap gap-x-7 gap-y-1">
              {STATUTORY.map((l) => (
                <li key={l.href}>
                  <External link={l} className="label" />
                </li>
              ))}
            </ul>
          </nav>

          <p className="mt-8 max-w-3xl text-[0.8125rem] leading-relaxed text-ivory/50">
            Destination information: Department of Tourism, Belagavi District —
            List of Tourist Places, January to December 2024. The list records
            no opening hours and no entry fees, so none are stated here.
          </p>
          {lang === "kn" && (
            /* Shown only in Kannada. In English there is nothing to
               disclose — the content IS the department's English. */
            <p className="mt-5 max-w-3xl border-l-2 border-warm/50 pl-4 text-[0.875rem] leading-relaxed text-warm/90">
              {t("lang.contentNotice")}
            </p>
          )}
          <p className="label mt-6 text-ivory/45">
            © {t("footer.government")} · Karnataka Tourism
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
        {link.note ? `(${link.note}, opens in a new tab)` : "(opens in a new tab)"}
      </span>
    </a>
  );
}
