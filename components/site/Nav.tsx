"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Masthead } from "./Masthead";
import { useLang } from "./LanguageProvider";
import { openSearch } from "@/lib/search-bus";
import { TextSize } from "./TextSize";
import { LANGUAGES } from "@/content/ui-strings";
import { MoreMenu } from "./MoreMenu";
import { MORE_MENU } from "@/content/official-links";

/**
 * Real routes, in the order the site reads.
 *
 * "Experiences" stays an anchor because the carousel lives on the homepage
 * and has no page of its own; from anywhere else it has to carry the path
 * or it scrolls nowhere.
 */
const LINKS = [
  { key: "nav.explore", href: "/explore" },
  { key: "nav.events", href: "/events" },
  { key: "nav.about", href: "/about" },
];

/*
 * Three things deliberately NOT in the header, and how each stays reachable:
 *
 *  - Plan Your Trip — the homepage section, and the footer's "Plan" heading,
 *    which links to `/plan` itself. Without that heading link the index would
 *    have no inbound link at all while still sitting in the sitemap.
 *  - Experiences — an anchor on the homepage, not a page. The hero's scroll
 *    cue points at it, which is how it was always meant to be found.
 *  - Stories — the footer's "The district" column.
 *
 * Search indexes all three, so they are still one keystroke away.
 */

/**
 * Over the hero, bare ivory text needs a shadow for the same reason the
 * caption does — bright daylight frames swallow it.
 *
 * Applied to the link row and the utilities, NOT to the <nav> itself. The
 * masthead sits on its own opaque plate, and when the shadow was set on the
 * container it inherited down into the wordmark, putting a dark halo behind
 * dark green type on a light background. `Masthead.tsx` has always said it
 * takes no shadow; this is what lets that hold.
 */
const OVER_HERO_SHADOW = {
  textShadow: "0 2px 16px rgba(10,24,17,0.95), 0 1px 3px rgba(10,24,17,0.75)",
} as const;

export function Nav() {
  // Transparent over the hero, ivory once past it. Tracked against the hero's
  // own height rather than a fixed pixel value so it stays correct on any
  // viewport.
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Only the homepage has a hero to be transparent over. Everywhere else the
  // bar is solid from the first paint — otherwise it is ivory-on-ivory and
  // the whole header disappears.
  const overHero = usePathname() === "/";
  const { lang, setLang, t } = useLang();

  // Derived, not stored: off the homepage the bar is always solid, so there
  // is nothing to synchronise and no first-paint flash of a transparent bar.
  const solid = !overHero || scrolled;

  useEffect(() => {
    if (!overHero) return;
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight - 96);
    // Once immediately, for a reload that lands mid-page.
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overHero]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* First in the tab order, and language-aware — it is the first thing
          a screen reader reads. */}
      <a
        href="#main"
        className="sr-only rounded-b-sm bg-forest px-5 py-3 text-ivory
                   focus:not-sr-only focus:absolute focus:left-4 focus:top-0 focus:z-[100]"
      >
        {t("common.skipToContent")}
      </a>

      <header
        className={[
          "fixed inset-x-0 top-0 z-50 transition-all duration-700",
          solid
            ? "bg-ivory/95 backdrop-blur-sm border-b border-sandstone/25"
            : "bg-transparent border-b border-transparent",
        ].join(" ")}
        style={{ transitionTimingFunction: "var(--ease-cine)" }}
      >
        {/* Scrim over the hero.
            Deeper and taller than the first attempt, which left the links
            washing out against bright sky. Three stops rather than two so it
            falls away smoothly instead of ending in a visible band edge —
            and tinted forest rather than black, so it reads as part of the
            palette and not as a grey bar laid over the photograph. */}
        {!solid && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44"
            style={{
              background:
                "linear-gradient(to bottom, rgba(14,34,25,0.82) 0%, rgba(14,34,25,0.52) 34%, rgba(14,34,25,0.2) 64%, rgba(14,34,25,0) 100%)",
            }}
          />
        )}

        <nav
          aria-label="Primary"
          className={[
            "relative mx-auto flex max-w-[1600px] items-start justify-between gap-8 px-6 sm:px-8",
            "transition-all duration-700",
          ].join(" ")}
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        >
          <Masthead />

          {/* Links */}
          <ul
            className="hidden shrink-0 items-center gap-6 self-center pt-1 xl:flex 2xl:gap-8"
            style={solid ? undefined : OVER_HERO_SHADOW}
          >
            {LINKS.map((link) => (
              <li key={link.key} className="shrink-0">
                <Link
                  href={link.href}
                  className={[
                    "label group relative inline-block whitespace-nowrap py-1.5 text-[0.8125rem] transition-colors duration-500",
                    solid
                      ? "text-charcoal/85 hover:text-forest"
                      : "text-ivory hover:text-warm",
                  ].join(" ")}
                >
                  {t(link.key)}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] origin-left scale-x-0 bg-turmeric transition-transform duration-500 group-hover:scale-x-100"
                    style={{ transitionTimingFunction: "var(--ease-cine)" }}
                  />
                </Link>
              </li>
            ))}

            {/* The department's own "More" menu, minus About Us — this site
                has its own, two rows up. Everything in here leaves for an
                official portal. */}
            <li className="shrink-0">
              <MoreMenu solid={solid} />
            </li>
          </ul>

          {/* Utilities */}
          <div
            className="flex shrink-0 items-center gap-5 self-center pt-1"
            style={solid ? undefined : OVER_HERO_SHADOW}
          >
            <span className="hidden sm:flex">
              <TextSize tone={solid ? "light" : "dark"} />
            </span>

            <button
              type="button"
              onClick={openSearch}
              aria-label={t("nav.search")}
              className={[
                "label hidden items-center gap-2 text-[0.8125rem] transition-colors duration-500 sm:inline-flex",
                solid ? "text-charcoal/85 hover:text-forest" : "text-ivory hover:text-warm",
              ].join(" ")}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.3" />
                <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              {t("nav.search")}
            </button>

            {/* The language toggle. It was removed when it did nothing;
                it is back now that it does. It switches the INTERFACE —
                destination text stays in the department's English until
                they supply usable Kannada, and the toggle says so. */}
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "kn" : "en")}
              aria-label={lang === "en" ? "Switch to Kannada" : "Switch to English"}
              className={[
                "label hidden min-h-11 items-center border-l pl-5 text-[0.8125rem]",
                "transition-colors duration-500 sm:inline-flex",
                solid
                  ? "border-sandstone/40 text-charcoal/85 hover:text-forest"
                  : "border-ivory/35 text-ivory hover:text-warm",
              ].join(" ")}
            >
              {LANGUAGES.map((l, i) => (
                <span key={l.code}>
                  {i > 0 && <span className="px-1.5 opacity-40">/</span>}
                  <span className={l.code === lang ? "text-turmeric" : undefined}>
                    {l.native}
                  </span>
                </span>
              ))}
            </button>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={t("nav.openMenu")}
              aria-expanded={open}
              /* Negative margin + padding: the hit area grows to 44x44
                 without moving anything. The icon itself is 22x14, which is
                 below the 24x24 WCAG 2.5.8 minimum and far below what a
                 thumb expects of the only navigation control on a phone. */
              className={[
                "-m-3 flex h-11 w-11 items-center justify-center p-3 xl:hidden",
                "transition-colors duration-500",
                solid ? "text-forest" : "text-ivory",
              ].join(" ")}
            >
              <svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden="true">
                <path d="M0 1h22M0 7h22M0 13h14" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile overlay */}
      <div
        className={[
          "fixed inset-0 z-[60] bg-ivory transition-opacity duration-500 xl:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        ].join(" ")}
        aria-hidden={!open}
        // Same reason as the Ask Belagavi panel: keep the closed overlay's
        // links out of the tab order, not just out of sight.
        inert={!open}
      >
        {/* The Ask Belagavi pill is `fixed bottom-5/7` at z-70 and this
            overlay is z-60, so the pill floats over the menu — by design,
            but it was landing squarely on the utilities row and clipping the
            language toggle. The row is lifted clear of it rather than the
            pill being hidden, because the point of the pill is to stay
            reachable. 20px pill inset + 48px pill + breathing room. */}
        <div className="flex h-full flex-col px-6 pb-24 pt-5 sm:pb-28">
          <div className="flex items-center justify-between">
            <span className="font-serif text-2xl font-medium text-forest">
              Belagavi<span className="text-turmeric">.</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("nav.closeMenu")}
              className="-m-3 flex h-11 w-11 items-center justify-center p-3 text-forest"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M2 2l16 16M18 2L2 18" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
          </div>

          <ul className="mt-14 flex flex-col gap-1">
            {LINKS.map((link, i) => (
              <li key={link.key} className="shrink-0">
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 py-3 font-serif text-[2.125rem] font-medium text-forest"
                >
                  <span className="label text-turmeric">{String(i + 1).padStart(2, "0")}</span>
                  {t(link.key)}
                </Link>
              </li>
            ))}
          </ul>

          {/* The same four as the desktop "More" menu. A dropdown inside an
              already-open menu is a second layer of disclosure for no gain,
              so on a phone they are simply listed, under a heading that says
              where they go. */}
          <nav aria-label="Official portals" className="mt-10">
            <h2 className="label text-sandstone">Official portals</h2>
            <ul className="mt-3">
              {MORE_MENU.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex min-h-[44px] items-center gap-2 text-[1.0625rem] text-charcoal/85"
                  >
                    {l.label}
                    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" aria-hidden="true" className="shrink-0 text-turmeric">
                      <path d="M4 2h6v6M10 2L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-sandstone/30 pt-5">
            <TextSize tone="light" />
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openSearch();
              }}
              className="label min-h-11 text-charcoal/85"
            >
              {t("nav.search")}
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "kn" : "en")}
              aria-label={lang === "en" ? "Switch to Kannada" : "Switch to English"}
              className="label min-h-11 text-charcoal/85"
            >
              {LANGUAGES.map((l, i) => (
                <span key={l.code}>
                  {i > 0 && <span className="px-1.5 opacity-40">/</span>}
                  <span className={l.code === lang ? "text-turmeric" : undefined}>{l.native}</span>
                </span>
              ))}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
