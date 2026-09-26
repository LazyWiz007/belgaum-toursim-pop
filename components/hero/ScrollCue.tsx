"use client";

import { useTranslations } from "next-intl";

/**
 * A 1px hairline with a dot running down it. Enough to say the page continues,
 * quiet enough not to read as a button.
 */
export function ScrollCue() {
  const t = useTranslations("hero");
  return (
    <a
      href="#experiences"
      aria-label={t("scrollCueAria")}
      className="group absolute bottom-10 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex"
    >
      <span className="label text-[0.625rem] text-ivory/45 transition-colors duration-500 group-hover:text-ivory/80">
        {t("scroll")}
      </span>
      <span className="relative block h-12 w-px overflow-hidden bg-ivory/20">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-turmeric to-transparent"
          style={{ animation: "trickle 2600ms cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
        />
      </span>
    </a>
  );
}
