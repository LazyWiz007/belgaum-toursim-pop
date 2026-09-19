"use client";

import Link from "next/link";
import { taluks, talukSlug } from "@/content/destinations";
import { PLAN_PAGES, PLAN_ORDER } from "@/content/plan-pages";
import { openAsk } from "@/lib/ask-bus";

/**
 * The footer.
 *
 * Its real job is the taluk column: thirteen internal links to the taluk
 * pages on every page of the site, which is what makes 111 destination pages
 * reachable in two clicks from anywhere.
 *
 * Deliberately absent: contact details, social links, a newsletter. We have
 * no department phone number, address or email, and inventing them here —
 * where they would read as official — is exactly the failure this project's
 * sourcing rule exists to prevent. `/about` asks for them in the open.
 */
export function Footer() {
  const list = taluks();

  return (
    <footer className="bg-forest text-ivory">
      <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-8 sm:py-24">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_1.6fr_1fr_1fr]">
          <div>
            <img
              src="/brand/logo.png"
              srcSet="/brand/logo.png 1x, /brand/logo@2x.png 2x"
              alt="Karnataka Tourism — Government of Karnataka"
              width={150}
              height={48}
              className="h-12 w-auto bg-ivory p-2"
            />
            <p className="label mt-6 text-ivory/70">Government of Karnataka</p>
            <p className="label mt-1 text-ivory/70">Department of Tourism</p>
            <p className="mt-4 font-serif text-[1.5rem] leading-tight text-warm">
              Belagavi District
            </p>
          </div>

          <nav aria-label="Taluks">
            <h2 className="label text-warm">Explore by taluk</h2>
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
              All 111 places →
            </Link>
          </nav>

          <nav aria-label="Plan your trip">
            <h2 className="label text-warm">Plan</h2>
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
            <h2 className="label text-warm">The district</h2>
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
            <button
              type="button"
              onClick={() => openAsk()}
              className="label mt-6 text-warm transition-colors hover:text-ivory"
            >
              Ask Belagavi →
            </button>
          </nav>
        </div>

        <div className="mt-16 border-t border-ivory/15 pt-8">
          <p className="max-w-3xl text-[0.8125rem] leading-relaxed text-ivory/50">
            Destination information: Department of Tourism, Belagavi District —
            List of Tourist Places, January to December 2024. The list records
            no opening hours and no entry fees, so none are stated here.
          </p>
          <p className="label mt-6 text-ivory/45">
            © Government of Karnataka · Karnataka Tourism
          </p>
        </div>
      </div>
    </footer>
  );
}
