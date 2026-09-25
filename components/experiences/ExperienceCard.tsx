"use client";

import { useTranslations } from "next-intl";
import type { PicturedDestination } from "@/content/destinations";
import { Frame } from "@/components/media/Frame";
import { Pattern, type PatternName } from "@/components/ornament/Pattern";
import { compactVisitors } from "@/lib/format";

/**
 * Card widths, chosen by how many cards the category actually has.
 *
 * A fixed 24% basis is right for Historic Places (many) and wrong for Cafes
 * (few) — four narrow cards and then a half-screen of empty ivory reads as a
 * bug. Fewer cards get wider, so every category fills its row.
 *
 * Written out in full because Tailwind scans for literal class strings.
 */
const WIDTH = {
  narrow: "basis-[78%] sm:basis-[46%] lg:basis-[31.5%] xl:basis-[24%]",
  mid: "basis-[78%] sm:basis-[48%] lg:basis-[38%] xl:basis-[30%]",
  wide: "basis-[80%] sm:basis-[54%] lg:basis-[44%] xl:basis-[38%]",
} as const;

export type CardWidth = keyof typeof WIDTH;

/** Pick a width from the number of cards in the row. */
export function widthFor(count: number): CardWidth {
  if (count >= 5) return "narrow";
  if (count >= 3) return "mid";
  return "wide";
}

type Props = {
  destination: PicturedDestination;
  motif: PatternName;
  width: CardWidth;
  /** Set while a sibling is hovered — this card recedes. */
  dimmed: boolean;
  onHover: (slug: string | null) => void;
  onOpen: (d: PicturedDestination) => void;
};

/**
 * One carousel card. A photograph on ivory — no border, no shadow, no card
 * background. The arch mask gives it a shape instead, and a row of them reads
 * as a colonnade.
 *
 * It is a button, not a link: `/explore/<slug>` does not exist, so every card
 * used to be a dead link. It opens the quick view instead.
 *
 * The hover state is where the design lives:
 *  - the whole card lifts off the ivory
 *  - the image pushes in slowly
 *  - a district motif surfaces in the corner
 *  - a turmeric rule draws under the whole card
 *  - every other card drops back, so the row focuses like a lens
 */
export function ExperienceCard({
  destination: d,
  motif,
  width,
  dimmed,
  onHover,
  onOpen,
}: Props) {
  const t = useTranslations("experiences");
  const tC = useTranslations("common");
  return (
    <button
      type="button"
      data-card
      aria-label={t("openDetailsAria", { name: d.name })}
      onClick={() => onOpen(d)}
      className={`group relative flex shrink-0 snap-start flex-col text-left
                  transition-[opacity,transform] duration-[600ms]
                  hover:-translate-y-2 focus-visible:-translate-y-2
                  ${WIDTH[width]}`}
      style={{
        opacity: dimmed ? 0.5 : 1,
        transitionTimingFunction: "var(--ease-cine)",
      }}
      onMouseEnter={() => onHover(d.slug)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(d.slug)}
      onBlur={() => onHover(null)}
    >
      <div className="mask-arch relative aspect-[3/4] overflow-hidden">
        <Frame
          slug={d.media}
          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 54vw, 30vw"
          className="transition-transform duration-[900ms] group-hover:scale-[1.06]"
        />

        {/* Warm wash rising from the bottom, so the card is grounded on hover
            rather than floating off the ivory. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[900ms] group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(to top, rgba(23,58,42,0.55) 0%, rgba(23,58,42,0.12) 40%, rgba(23,58,42,0) 64%)",
          }}
        />

        {/* District motif, surfacing. Kept inside the frame's bounds — a
            negative offset gets clipped by the overflow-hidden the image
            zoom needs. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-6 w-20 translate-y-2 opacity-0 transition-all duration-[1100ms] group-hover:translate-y-0 group-hover:opacity-100 sm:w-24"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        >
          <Pattern name={motif} opacity={0.38} className="w-full" />
        </div>

        {/* Rises out of the photograph on hover — the "open me" affordance,
            inside the frame so it costs no layout height. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-7 left-5 inline-flex translate-y-2 items-center gap-2 opacity-0 transition-all duration-[700ms] group-hover:translate-y-0 group-hover:opacity-100"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        >
          <span className="label text-ivory">{t("view")}</span>
          <svg width="14" height="9" viewBox="0 0 13 9" fill="none" className="text-turmeric">
            <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </span>
      </div>

      {/* Caption on ivory, below the frame — never a panel on top of it. */}
      <div className="relative pt-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="label text-moss">{d.taluk ?? tC("district")}</span>
          {d.annualVisitors !== null && (
            <span className="label tabular-nums text-sandstone">
              {tC("visitors", { count: compactVisitors(d.annualVisitors) })}
            </span>
          )}
        </div>

        <h3
          className="mt-2.5 font-serif text-[1.65rem] font-medium leading-tight text-forest transition-colors duration-[700ms] group-hover:text-ghats"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        >
          {d.name}
        </h3>

        <p className="mt-2 text-[0.9375rem] font-normal leading-relaxed text-charcoal/75">
          {d.summary}
        </p>

        {/* The one line on the whole card, and only on hover. */}
        <span
          aria-hidden="true"
          className="absolute -bottom-3 left-0 h-[2px] w-full origin-left scale-x-0 bg-turmeric transition-transform duration-[800ms] group-hover:scale-x-100 group-focus-visible:scale-x-100"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        />
      </div>
    </button>
  );
}
