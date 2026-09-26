"use client";

import { useTranslations } from "next-intl";

type Props = {
  count: number;
  index: number;
  duration: number;
  paused: boolean;
  onSelect: (i: number) => void;
  labels: string[];
};

/**
 * Thin bars, bottom-right. The active one fills with turmeric over the slide's
 * dwell, so the carousel tells you how long you have rather than jumping
 * without warning.
 */
export function HeroProgress({ count, index, duration, paused, onSelect, labels }: Props) {
  const t = useTranslations("hero");
  return (
    <div className="flex items-center gap-3 self-start lg:self-auto lg:pb-2">
      <span className="label tabular-nums text-ivory/50">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="flex items-center gap-2">
        {Array.from({ length: count }).map((_, i) => {
          const active = i === index;
          const seen = i < index;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelect(i)}
              aria-label={t("goToSlide", { n: i + 1, label: labels[i] })}
              aria-current={active}
              /* h-11 on phones: the visual rule stays a hairline, centred,
                 but the hit area is a thumb's worth. h-6 met the 24px
                 minimum and no more, over a moving video. */
              className="group relative h-11 w-10 sm:h-6 sm:w-14"
            >
              {/* Generous invisible hit area, hairline visual. Two pixels,
                  not one: a 1px ivory rule at 25% vanished completely against
                  bright frames even with the scrim under it. */}
              <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-ivory/30 transition-colors duration-300 group-hover:bg-ivory/55" />
              <span
                className="absolute inset-x-0 top-1/2 h-0.5 origin-left -translate-y-1/2 bg-turmeric"
                style={{
                  transform: `translateY(-50%) scaleX(${active ? 1 : seen ? 1 : 0})`,
                  opacity: seen && !active ? 0.35 : 1,
                  // The fill is the timer. Restarting the transition on each
                  // slide is what makes it track the dwell rather than drift.
                  transition: active
                    ? `transform ${paused ? 0 : duration}ms linear`
                    : "transform 300ms ease, opacity 300ms ease",
                }}
              />
            </button>
          );
        })}
      </div>

      <span className="label tabular-nums text-ivory/50">
        {String(count).padStart(2, "0")}
      </span>
    </div>
  );
}
