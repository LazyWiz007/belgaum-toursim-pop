"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { picturedByCategory, type Category, type PicturedDestination } from "@/content/destinations";
import { VineDivider, Pattern, MOTIF_CYCLE } from "@/components/ornament/Pattern";
import { CategoryIndex } from "./CategoryIndex";
import { ExperienceCard, widthFor } from "./ExperienceCard";
import { QuickView } from "./QuickView";

const GAP = 28; // px — must match `gap-7` on the track.

export function TopExperiences() {
  const t = useTranslations("experiences");
  const tC = useTranslations("common");
  const [category, setCategory] = useState<Category>("historic");
  const [hovered, setHovered] = useState<string | null>(null);
  const [opened, setOpened] = useState<PicturedDestination | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [overflows, setOverflows] = useState(true);

  /**
   * Where the heading's text begins, in px from the window's left edge.
   *
   * The track is full-bleed so cards can run off the right of the screen, but
   * its first card has to line up with the heading above it or the section
   * looks unconsidered — at 1900px the two were 150px apart. This is measured
   * rather than computed from `100vw`, because `100vw` includes the
   * scrollbar and the container's own inset does not.
   */
  const [inset, setInset] = useState<number | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const items = picturedByCategory(category);
  const width = widthFor(items.length);

  const measure = useCallback(() => {
    const rail = railRef.current;
    if (rail) setInset(Math.round(rail.getBoundingClientRect().left));

    const el = trackRef.current;
    if (!el) return;
    // 2px of slack — sub-pixel scroll widths otherwise leave "next" enabled
    // at the very end of the track.
    const scrollable = el.scrollWidth > el.clientWidth + 2;
    setOverflows(scrollable);
    setAtStart(el.scrollLeft <= 2);
    setAtEnd(!scrollable || el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  }, []);

  useLayoutEffect(measure, [measure, category]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    // Fonts and images settle after first paint and change scrollWidth.
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
  }, [measure]);

  // Reset to the first card when the category changes.
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0, behavior: "auto" });
  }, [category]);

  const page = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    // Scroll by one card plus its gap, so a card always lands on the snap
    // point rather than half-showing.
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + GAP : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const pad = inset ?? undefined;

  return (
    <section
      id="experiences"
      aria-labelledby="experiences-heading"
      className="relative overflow-hidden bg-ivory"
    >
      {/* A very quiet lotus, large, bleeding off the right edge — depth in the
          ivory without becoming a visible graphic. */}
      <Pattern
        name="lotus"
        opacity={0.04}
        className="pointer-events-none absolute -right-40 top-40 hidden w-[42rem] lg:block"
      />

      <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-20 sm:px-8 sm:pb-36 sm:pt-24">
        {/* Zero-width probe sitting exactly where the heading's text starts.
            The track's left padding is measured off this. */}
        <div ref={railRef} aria-hidden="true" className="pointer-events-none absolute left-4 top-0 h-0 w-0 sm:left-8" />

        <VineDivider className="mb-16 sm:mb-20" />

        <div className="flex flex-wrap items-end justify-between gap-8">
          <header className="max-w-3xl">
            <p className="label text-moss">{tC("district")}</p>
            <h2
              id="experiences-heading"
              className="mt-4 font-serif font-medium leading-[1.08] text-forest"
              style={{ fontSize: "clamp(2.5rem, 5.2vw, 4rem)" }}
            >
              {t("heading")}
              <span className="block italic font-normal text-moss">{t("headingSub")}</span>
            </h2>
            <p className="mt-6 max-w-xl text-[1.0625rem] font-normal leading-relaxed text-charcoal/75">
              {t("standfirst")}
            </p>
          </header>

          {/* Arrows sit with the heading, not floating over the photography.
              Hidden outright when the row fits — two dead circles are worse
              than none. */}
          {overflows && (
            <div className="flex items-center gap-3">
              <Arrow dir="prev" disabled={atStart} onClick={() => page(-1)} />
              <Arrow dir="next" disabled={atEnd} onClick={() => page(1)} />
            </div>
          )}
        </div>

        <div className="mt-14 border-t border-sandstone/30 pt-10 sm:mt-16">
          <CategoryIndex active={category} onSelect={setCategory} />
        </div>
      </div>

      {/* The track breaks out of the padded container so cards can run to the
          right edge of the screen — it should read as continuing off-screen,
          not as a boxed row. */}
      <div className="relative -mt-4">
        <div
          ref={trackRef}
          role="region"
          aria-label={t("regionAria", { count: items.length })}
          tabIndex={0}
          className="flex snap-x snap-mandatory gap-7 overflow-x-auto scroll-smooth
                     px-4 pb-24 sm:px-8 lg:pb-28
                     [-ms-overflow-style:none] [scrollbar-width:none]
                     [&::-webkit-scrollbar]:hidden"
          style={{
            paddingLeft: pad,
            scrollPaddingLeft: pad,
            // Room for the last card to snap flush left without a gap on the
            // right; when the row fits, the same inset keeps it symmetrical.
            paddingRight: overflows ? pad : undefined,
          }}
        >
          {items.map((d, i) => (
            <ExperienceCard
              key={`${category}-${d.slug}`}
              destination={d}
              motif={MOTIF_CYCLE[i % MOTIF_CYCLE.length]}
              width={width}
              dimmed={hovered !== null && hovered !== d.slug}
              onHover={setHovered}
              onOpen={setOpened}
            />
          ))}
        </div>

        {/* Ivory dissolving in from both edges, so the row fades out rather
            than being cut off by the window. Only shown on the side there is
            actually more to see. */}
        <EdgeFade side="left" show={overflows && !atStart} />
        <EdgeFade side="right" show={overflows && !atEnd} />
      </div>

      <QuickView destination={opened} onClose={() => setOpened(null)} />
    </section>
  );
}

function EdgeFade({ side, show }: { side: "left" | "right"; show: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 z-10 w-16 transition-opacity duration-700 sm:w-28 lg:w-44
                  ${side === "left" ? "left-0" : "right-0"}
                  ${show ? "opacity-100" : "opacity-0"}`}
      style={{
        background: `linear-gradient(to ${side === "left" ? "right" : "left"},
          var(--color-ivory) 0%,
          color-mix(in srgb, var(--color-ivory) 82%, transparent) 38%,
          transparent 100%)`,
        transitionTimingFunction: "var(--ease-cine)",
      }}
    />
  );
}

function Arrow({
  dir,
  disabled,
  onClick,
}: {
  dir: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const t = useTranslations("experiences");
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? t("previous") : t("next")}
      className="group flex h-12 w-12 items-center justify-center rounded-full
                 border border-sandstone/50 text-forest
                 transition-all duration-500 enabled:hover:border-turmeric
                 enabled:hover:bg-forest enabled:hover:text-ivory
                 disabled:cursor-not-allowed disabled:opacity-25"
      style={{ transitionTimingFunction: "var(--ease-cine)" }}
    >
      <svg
        width="17"
        height="11"
        viewBox="0 0 13 9"
        fill="none"
        aria-hidden="true"
        className={dir === "prev" ? "rotate-180" : ""}
      >
        <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </button>
  );
}
