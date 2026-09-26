"use client";

import { useTranslations } from "next-intl";
import { CATEGORIES, type Category } from "@/content/destinations";

type Props = {
  active: Category;
  onSelect: (c: Category) => void;
};

/**
 * Not a pill-button filter bar. A numbered editorial index, set in the serif,
 * with a turmeric rule that draws under whichever entry is live.
 */
export function CategoryIndex({ active, onSelect }: Props) {
  const t = useTranslations("experiences");
  const tCat = useTranslations("categories");
  return (
    <nav
      aria-label={t("categoriesNav")}
      className="grid grid-cols-2 gap-x-8 gap-y-5 sm:gap-x-14 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-12 xl:gap-x-16"
    >
      {CATEGORIES.map((c) => {
        const on = c.id === active;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect(c.id)}
            aria-pressed={on}
            className="group flex items-baseline gap-2.5 text-left sm:gap-3.5"
          >
            <span
              className={[
                "label tabular-nums transition-colors duration-500",
                on ? "text-turmeric" : "text-moss/60 group-hover:text-moss",
              ].join(" ")}
            >
              {c.numeral}
            </span>

            <span className="relative">
              <span
                className={[
                  "block font-serif leading-none transition-colors duration-500",
                  "text-[1.375rem] sm:text-[2rem] lg:text-[2.25rem]",
                  on
                    ? "font-medium text-forest"
                    : "font-normal text-forest/55 group-hover:text-forest/85",
                ].join(" ")}
              >
                {tCat(c.id)}
              </span>
              <span
                aria-hidden="true"
                className="absolute -bottom-2 left-0 h-px w-full origin-left bg-turmeric transition-transform duration-[800ms]"
                style={{
                  transform: `scaleX(${on ? 1 : 0})`,
                  transitionTimingFunction: "var(--ease-cine)",
                }}
              />
            </span>
          </button>
        );
      })}
    </nav>
  );
}
