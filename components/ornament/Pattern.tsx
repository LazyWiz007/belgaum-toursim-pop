/**
 * The district's own ornament, from `Patterns/`.
 *
 * These are ivory line drawings on transparency — a lotus, a mandala
 * medallion, a leafy vine, a temple arch. They're used structurally rather
 * than as decoration dropped on top: the arch masks photography, the vine
 * divides sections, the lotus and mandala appear as watermarks on hover.
 *
 * Always low-opacity. If you can see one clearly, it's too strong.
 */

export type PatternName = "lotus" | "vine" | "mandala" | "medallion" | "arch" | "corner";

/**
 * The rotation used wherever a run of cards each needs its own motif, so two
 * neighbours never surface the same ornament. Four entries against the
 * plaque wall's three-step colour cadence gives a twelve-cell period — long
 * enough that the repeat is not visible within one viewport.
 *
 * It lives here rather than in a component because both the experiences
 * carousel and the /explore grid index into it, and they have to agree.
 */
export const MOTIF_CYCLE: PatternName[] = ["mandala", "lotus", "corner", "medallion"];

/** Artboard numbers, mapped to what each one actually is. */
const FILES: Record<PatternName, string> = {
  lotus: "/patterns/pattern-1.png",
  vine: "/patterns/pattern-2.png",
  mandala: "/patterns/pattern-3.png",
  medallion: "/patterns/pattern-4.png",
  arch: "/patterns/pattern-5.png",
  corner: "/patterns/pattern-6.png",
};

type Props = {
  name: PatternName;
  className?: string;
  /** 0–1. Anything above ~0.12 starts to compete with the photography. */
  opacity?: number;
};

export function Pattern({ name, className = "", opacity = 0.07 }: Props) {
  return (
    <img
      src={FILES[name]}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    />
  );
}

/**
 * The same ornament as `<Pattern>`, painted in the current text colour
 * rather than its own ivory.
 *
 * The PNGs are ivory line drawings. That is right on a dark ground and
 * nearly invisible on a light one — measured, ivory on turmeric is about
 * 2:1, so when the Ask Belagavi pill went gold the mandala dissolved into
 * it. Using the file as a CSS mask instead of as an image lets the ornament
 * take `currentColor`, so it stays legible on whatever it sits on.
 */
export function PatternMask({
  name,
  className = "",
}: {
  name: PatternName;
  className?: string;
}) {
  const url = `url("${FILES[name]}")`;
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block bg-current ${className}`}
      style={{
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}

/**
 * A horizontal rule with the district's vine motif at its centre — used
 * between the hero and the first section, where a plain <hr> would feel
 * like an admin page.
 */
export function VineDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-6 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-sandstone/50 sm:w-28" />
      <svg
        width="72"
        height="16"
        viewBox="0 0 72 16"
        fill="none"
        className="shrink-0 text-turmeric"
      >
        {/* A small flourish traced from the vine artboard. */}
        <path
          d="M2 8c6-6 12 6 18 0s12-6 18 0 12 6 18 0"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.75"
        />
        <circle cx="68" cy="8" r="1.75" fill="currentColor" opacity="0.75" />
        <circle cx="4" cy="8" r="1.75" fill="currentColor" opacity="0.75" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-sandstone/50 sm:w-28" />
    </div>
  );
}
