"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { HeroSlide } from "@/content/hero";

/**
 * Which slide you are looking at.
 *
 * Sits bottom-left, out of the way of the centred masthead. It is a caption
 * for the photograph, not a second title — so it stays smaller than the
 * "Belagavi" it sits beneath.
 *
 * Keyed on the slide so React remounts it and the stagger replays on change.
 */
export function HeroCaption({ slide }: { slide: HeroSlide }) {
  const t = useTranslations("hero");
  return (
    <div key={slide.slug} data-hero-caption className="max-w-[30rem]">
      <p
        className="label text-warm animate-[rise_900ms_var(--ease-cine)_both]"
        style={{
          animationDelay: "60ms",
          textShadow: "0 1px 12px rgba(10,24,17,0.9)",
        }}
      >
        {t(`slides.${slide.slug}.kicker`)}
      </p>

      {/* Text over photography needs more weight than text over ivory. These
          frames are bright daylight over pale stone, and light type at low
          opacity dissolved into them — so the body copy runs at medium weight
          and near-full opacity, with a soft shadow doing the rest. */}
      <h2
        className="mt-2 font-serif font-medium leading-[1.08] tracking-[0.01em] text-ivory animate-[rise_900ms_var(--ease-cine)_both]"
        style={{
          fontSize: "clamp(1.5rem, 2.2vw, 2rem)",
          animationDelay: "140ms",
          textShadow: "0 2px 24px rgba(10,24,17,0.8), 0 1px 3px rgba(10,24,17,0.6)",
        }}
      >
        {slide.name}
      </h2>

      {/* Phones get the name and nothing else. There is one column of space
          between the masthead's call to action and the bottom of the frame,
          and two lines of description spend all of it — the caption grew
          upwards into the button. The name plus "Explore this place" is the
          whole job of a caption anyway; the description is on the page it
          links to. */}
      <p
        className="mt-2 hidden max-w-[28rem] text-[0.9375rem] font-normal leading-relaxed text-ivory/80 animate-[rise_900ms_var(--ease-cine)_both] sm:block"
        style={{
          animationDelay: "220ms",
          textShadow: "0 1px 16px rgba(10,24,17,0.85), 0 1px 2px rgba(10,24,17,0.6)",
        }}
      >
        {t(`slides.${slide.slug}.description`)}
      </p>

      <Link
        href={slide.href}
        /* min-h-11: the link's text is 19px tall, under the 24px WCAG
           2.5.8 minimum and awkward to hit over a video. */
        className="group mt-4 inline-flex min-h-11 items-center gap-2.5 animate-[rise_900ms_var(--ease-cine)_both]"
        style={{ animationDelay: "300ms", textShadow: "0 1px 14px rgba(10,24,17,0.9)" }}
      >
        <span className="label text-ivory transition-colors duration-500 group-hover:text-warm">
          {t("exploreThisPlace")}
        </span>
        <span className="relative block h-px w-8 overflow-hidden bg-ivory/40">
          <span
            aria-hidden="true"
            className="absolute inset-0 origin-left scale-x-0 bg-turmeric transition-transform duration-700 group-hover:scale-x-100"
            style={{ transitionTimingFunction: "var(--ease-cine)" }}
          />
        </span>
        <svg
          width="13"
          height="9"
          viewBox="0 0 13 9"
          fill="none"
          aria-hidden="true"
          className="text-ivory transition-all duration-700 group-hover:translate-x-1 group-hover:text-turmeric"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        >
          <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </Link>
    </div>
  );
}
