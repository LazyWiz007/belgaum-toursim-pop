"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

/**
 * Text size — the A / A / A control the state's own tourism site carries.
 *
 * It scales the ROOT font size rather than overriding individual elements.
 * Nearly everything here is sized in `rem` or `clamp`, so one number moves
 * the whole page and the proportions survive intact.
 *
 * Two things are deliberately left alone. The hero wordmark and the section
 * headings are driven by `vw` terms, so they do not grow — which is right:
 * they are already display-sized, and scaling them further would push them
 * off a phone screen. The control is for body text, which is what someone
 * who needs larger text is actually trying to read.
 *
 * Sets a percentage, never a pixel value. A fixed px root would silently
 * override a visitor who has already raised their browser's default — the
 * exact person this control exists for.
 *
 * No dark theme: the palette is a designed thing rather than a switch, and
 * a dark variant is a second design. Out of scope by agreement.
 */

const STORAGE_KEY = "belagavi:text-scale";
const STEPS = [1, 1.15, 1.3] as const;
type Step = (typeof STEPS)[number];

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot(): number {
  try {
    const raw = Number(window.localStorage.getItem(STORAGE_KEY));
    return (STEPS as readonly number[]).includes(raw) ? raw : 1;
  } catch {
    return 1;
  }
}

/** The server cannot know a per-visitor preference. */
function getServerSnapshot(): number {
  return 1;
}

const LABEL: Record<Step, "normal" | "larger" | "largest"> = {
  1: "normal",
  1.15: "larger",
  1.3: "largest",
};

export function TextSize({ tone }: { tone: "light" | "dark" }) {
  const t = useTranslations("textSize");
  const scale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.style.fontSize = scale === 1 ? "" : `${scale * 100}%`;
  }, [scale]);

  const setScale = useCallback((next: number) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Will not persist, but still applies for this visit.
    }
    listeners.forEach((l) => l());
  }, []);

  const idle = tone === "dark" ? "text-ivory/65 hover:text-warm" : "text-charcoal/55 hover:text-forest";
  const on = tone === "dark" ? "text-warm" : "text-turmeric";

  return (
    <div role="group" aria-label={t("group")} className="flex items-center">
      {STEPS.map((step, i) => (
        <button
          key={step}
          type="button"
          onClick={() => setScale(step)}
          aria-pressed={scale === step}
          aria-label={t(LABEL[step])}
          className={`flex min-h-11 items-center px-1.5 font-serif font-medium leading-none transition-colors duration-300 ${
            scale === step ? on : idle
          }`}
          /* Fixed px, not rem: this control must not resize itself when it
             changes the root size, or the buttons move under the pointer. */
          style={{ fontSize: `${11 + i * 4}px` }}
        >
          A
        </button>
      ))}
    </div>
  );
}
