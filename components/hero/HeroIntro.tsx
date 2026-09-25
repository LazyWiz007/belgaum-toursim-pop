"use client";

import { openAsk, ITINERARY_PROMPT } from "@/lib/ask-bus";
import { useTranslations } from "next-intl";

/**
 * The hero's masthead: the welcome, and the assistant's call to action.
 * Nothing else — the photograph's caption lives bottom-left, out of the way.
 *
 * Composition notes, because earlier passes got both wrong:
 *
 *  - The title carries its own hierarchy. "Welcome to" is a quiet line above;
 *    "Belagavi" is the anchor of the whole page and is set large enough to
 *    behave like one. Two same-sized lines read as a label, not a welcome.
 *
 *  - The button is ivory, not turmeric. The palette reserves turmeric for
 *    hairlines, arrows and active states — never as a fill behind a large
 *    area — and a flat gold pill over photography looked exactly as cheap as
 *    that rule predicts. Ivory on a dark frame is the highest-contrast,
 *    calmest option available, and it leaves gold to do accent work.
 */

export function HeroIntro() {
  const t = useTranslations("hero");
  const title = t("title");
  return (
    <div className="flex flex-col items-center text-center">
      <p
        className="font-serif italic font-normal leading-none text-ivory/90"
        style={{
          fontSize: "clamp(1.25rem, 2.3vw, 2rem)",
          textShadow: "0 2px 18px rgba(10,24,17,0.85)",
          animation: "hero-fade 900ms var(--ease-cine) 120ms both",
        }}
      >
        {t("welcome")}
      </p>

      {/* Letters arrive one after another, each unblurring as it settles.
          Per-letter rather than per-word because at this size the word is
          the composition — a single block fading in reads as a page that
          loaded, not as one that opened. */}
      <h1
        className="mt-2 font-serif font-medium leading-[0.92] tracking-[-0.015em] text-ivory sm:mt-3"
        style={{
          // The floor is what governs on a phone: at 402px, 9.5vw is only 38px,
          // so the old 3.75rem floor rendered "Belagavi" at 60px — 186px wide
          // on a 402px screen, less than half of it, which is not a hero.
          // 4.75rem fills about 60% of the width. Tablet and desktop are
          // unchanged, since the vw term still wins there.
          fontSize: "clamp(4.75rem, 9.5vw, 8.5rem)",
          textShadow: "0 4px 40px rgba(10,24,17,0.7), 0 2px 6px rgba(10,24,17,0.5)",
        }}
      >
        <span className="sr-only">{title}</span>
        <span aria-hidden="true" className="inline-flex">
          {title.split("").map((letter, i) => (
            <span
              key={i}
              className="inline-block"
              style={{ animation: `hero-letter 1100ms var(--ease-cine) ${320 + i * 70}ms both` }}
            >
              {letter}
            </span>
          ))}
        </span>
      </h1>

      {/* A flourish from the district's own pattern set, in gold. Gives the
          title a base to sit on and separates it from the action without
          drawing a rule across the photograph. */}
      <span
        aria-hidden="true"
        className="mt-6 flex items-center gap-4 sm:mt-7 sm:gap-5"
        style={{ animation: "hero-fade 1000ms var(--ease-cine) 1020ms both" }}
      >
        <span className="h-px w-16 bg-gradient-to-r from-transparent to-turmeric/80 sm:w-28" />
        <svg width="54" height="12" viewBox="0 0 54 12" fill="none" className="shrink-0 text-turmeric">
          <path
            d="M2 6c4.5-4.5 9 4.5 13.5 0S24.5 1.5 29 6s9 4.5 13.5 0"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.85"
          />
          <circle cx="50.5" cy="6" r="1.6" fill="currentColor" opacity="0.85" />
        </svg>
        <span className="h-px w-16 bg-gradient-to-l from-transparent to-turmeric/80 sm:w-28" />
      </span>

      {/* Primary action. The site is being built around the assistant, so the
          hero's main action opens it with the question already asked rather
          than sending the visitor to a static page. */}
      <button
        type="button"
        onClick={() => openAsk(ITINERARY_PROMPT)}
        className="group relative mt-8 inline-flex items-center gap-4 rounded-full bg-ivory
                   py-[1.0625rem] pl-8 pr-6 transition-[transform,box-shadow] duration-500
                   hover:-translate-y-0.5 sm:mt-9 sm:pl-9 sm:pr-7"
        style={{
          transitionTimingFunction: "var(--ease-cine)",
          boxShadow: "0 14px 46px rgba(10,24,17,0.5), 0 2px 8px rgba(10,24,17,0.35)",
          animation: "hero-rise 1000ms var(--ease-cine) 1160ms both",
        }}
      >
        {/* Gold ring, drawn on hover — the accent, not the fill. */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full ring-2 ring-turmeric/0 transition-all duration-500 group-hover:ring-turmeric/100"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        />

        <span
          aria-hidden="true"
          className="relative flex h-5 w-5 shrink-0 items-center justify-center text-turmeric"
        >
          {/* A small four-point mark — the "AI" tell, in the district's gold. */}
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M10 1.5c.55 4.3 4.2 7.95 8.5 8.5-4.3.55-7.95 4.2-8.5 8.5-.55-4.3-4.2-7.95-8.5-8.5 4.3-.55 7.95-4.2 8.5-8.5z"
              fill="currentColor"
            />
          </svg>
        </span>

        <span className="relative text-[0.9375rem] font-bold tracking-[0.005em] text-forest sm:text-[1.0625rem]">
          {t("askAiCta")}
        </span>

        <svg
          width="16"
          height="11"
          viewBox="0 0 13 9"
          fill="none"
          aria-hidden="true"
          className="relative text-turmeric transition-transform duration-700 group-hover:translate-x-1.5"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        >
          <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </button>
    </div>
  );
}
