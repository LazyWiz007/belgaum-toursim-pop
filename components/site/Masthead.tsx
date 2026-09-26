"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

/**
 * The masthead "nudge".
 *
 * An ivory tab that hangs from the very top of the page, with its two bottom
 * corners generously rounded and — the part that makes it read as grown out
 * of the bar rather than pasted onto it — a concave fillet on each side where
 * it meets the top edge. Same trick as an iOS notch or Dynamic Island: the
 * outward curve is what sells it.
 *
 * CSS has no inverse border radius, so each fillet is a small square of ivory
 * with a quarter-disc masked out of it, sitting just outside the plate.
 *
 * No shadow. Ivory against photography already separates cleanly, and a
 * shadow under a shape this large read as a sticker floating above the page
 * rather than part of it.
 *
 * Sizes step down on small screens: the fillet radius has to stay inside the
 * page gutter or it clips at the viewport edge, and the tagline is dropped
 * before the wordmark is.
 *
 * It links to `/`, not `#top`. The anchor only ever resolved on the homepage
 * — everywhere else it was a silent no-op, which is the opposite of what a
 * masthead is for.
 */

type Size = { r: number; f: number };

/** Bottom corner radius and concave fillet radius, per breakpoint. */
const SM: Size = { r: 18, f: 14 };
const LG: Size = { r: 26, f: 20 };

export function Masthead() {
  const t = useTranslations("masthead");
  const tC = useTranslations("common");
  return (
    <div className="relative shrink-0 self-start" style={{ animation: "nudge-drop 1100ms cubic-bezier(0.34, 1.4, 0.5, 1) 60ms both" }}>
      <Fillet side="left" />
      <Fillet side="right" />

      <Link
        href="/"
        aria-label={t("homeAria")}
        className="relative flex items-center gap-3 bg-ivory px-4 pb-3.5 pt-2.5
                   rounded-b-[18px] transition-all duration-700
                   sm:gap-5 sm:rounded-b-[26px] sm:px-7 sm:pb-5 sm:pt-4"
        style={{ transitionTimingFunction: "var(--ease-cine)" }}
      >
        {/* The state emblem, not the tourism wordmark.
 
            No `srcSet`: the source is 147x127 and renders at 48px tall, so it
            is already covering 2.6x density — a @2x here could only be an
            upscale, which is a bigger file for a softer image.
 
            The supplied file had a solid white canvas, which would have shown
            as a white rectangle on this ivory plate (#fff against #f5f1e7).
            `district-emblem.png` is the same artwork with that canvas flood
            filled to transparency from the border inwards, so the white
            inside the shield is untouched. The original is kept beside it. */}
        <img
          src="/brand/district-emblem.png"
          alt={tC("emblemAlt")}
          width={147}
          height={127}
          className="h-9 w-auto shrink-0 transition-all duration-700 sm:h-12"
        />

        <span aria-hidden="true" className="h-8 w-px bg-sandstone/45 sm:h-11" />

        <span className="flex flex-col items-center">
          <span className="font-serif text-[1.375rem] font-semibold leading-none tracking-wide text-forest sm:text-[2rem]">
            {t("wordmark")}
          </span>
          {/* TODO: confirm this line with the department before launch — it
              comes from the reference layout, not from any official source. */}
          <span className="label mt-1.5 hidden text-[0.5625rem] leading-none text-moss sm:block">
            {t("tagline")}
          </span>
        </span>
      </Link>
    </div>
  );
}

function Fillet({ side }: { side: "left" | "right" }) {
  const at = side === "left" ? "0% 100%" : "100% 100%";
  const mask = (f: number) => `radial-gradient(circle at ${at}, transparent ${f}px, #000 ${f}px)`;

  return (
    <>
      {/* Two elements rather than one responsive one: the mask radius has to
          match the element's size exactly, and CSS cannot interpolate that
          across a breakpoint. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 block bg-ivory sm:hidden"
        style={{
          width: SM.f,
          height: SM.f,
          [side]: -SM.f,
          WebkitMaskImage: mask(SM.f),
          maskImage: mask(SM.f),
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 hidden bg-ivory sm:block"
        style={{
          width: LG.f,
          height: LG.f,
          [side]: -LG.f,
          WebkitMaskImage: mask(LG.f),
          maskImage: mask(LG.f),
        }}
      />
    </>
  );
}
