"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { PicturedDestination } from "@/content/destinations";
import { Frame } from "@/components/media/Frame";
import { Pattern } from "@/components/ornament/Pattern";
import { mapsDirections } from "@/lib/geo";
import { openAsk } from "@/lib/ask-bus";

/**
 * A card, opened.
 *
 * The cards used to link to `/explore/<slug>`, which does not exist — every
 * one was a dead link. Rather than build 111 pages to fix that, the card
 * opens here: the department's full description, its recorded visitor count,
 * directions where we have coordinates, and a way to carry the place into
 * the assistant.
 *
 * That last one is the point. "Ask about this place" hands the slug to Ask
 * Belagavi, so a visitor goes from browsing to planning without retyping
 * anything.
 */
export function QuickView({
  destination,
  onClose,
}: {
  destination: PicturedDestination | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const open = destination !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      // Keep Tab inside the panel. `aria-modal` tells a screen reader the
      // page behind is inert, but it does nothing for the keyboard — without
      // this, Tab walks off into the page the panel is covering.
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !panel.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    // Stop the page scrolling behind the panel.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus(), 120);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open, onClose]);

  const d = destination;
  const hasPoint = d?.coords && d.coordsConfidence !== "taluk-only";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={d ? d.name : undefined}
      aria-hidden={!open}
      inert={!open}
      className={[
        "fixed inset-0 z-[80] flex items-end justify-center sm:items-center",
        "transition-opacity duration-500",
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
      ].join(" ")}
      style={{ transitionTimingFunction: "var(--ease-cine)" }}
    >
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-forest/55 backdrop-blur-[2px]"
      />

      <div
        ref={panelRef}
        className={[
          "relative flex max-h-[92svh] w-full flex-col overflow-hidden bg-ivory",
          "sm:max-h-[86svh] sm:w-[min(52rem,92vw)] sm:flex-row sm:rounded-sm",
          "transition-all duration-[600ms]",
          open ? "translate-y-0" : "translate-y-8",
        ].join(" ")}
        style={{ transitionTimingFunction: "var(--ease-cine)" }}
      >
        {d && (
          <>
            {/* Image — arch-masked on wide screens, as on the card it came from. */}
            <div className="relative shrink-0 sm:w-[44%]">
              <div className="mask-arch relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:h-full">
                {/* Frame renders a <picture>, which is inline — it has to be
                    stretched explicitly to fill a height-driven box. */}
                <div className="absolute inset-0 [&>picture]:block [&>picture]:h-full [&>picture]:w-full">
                  <Frame slug={d.media} sizes="(max-width: 640px) 100vw, 24rem" />
                </div>
              </div>
            </div>

            <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto p-6 sm:p-8">
              <Pattern
                name="lotus"
                opacity={0.05}
                className="pointer-events-none absolute -right-10 -top-8 w-44"
              />

              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="label text-moss">
                    {d.taluk ? `${d.taluk} Taluk` : "Belagavi District"}
                    {d.officialCategory ? ` · ${d.officialCategory}` : ""}
                  </p>
                  <h3 className="mt-2 font-serif text-[2rem] font-medium leading-tight text-forest">
                    {d.name}
                  </h3>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center text-charcoal/50 transition-colors hover:text-forest"
                >
                  <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
              </div>

              {d.annualVisitors !== null && (
                <p className="label mt-4 text-sandstone">
                  {d.annualVisitors.toLocaleString("en-IN")} visitors recorded in 2024
                  {d.visitorNote && !/^\d[\d,]*$/.test(d.visitorNote) ? " ·" : ""}
                </p>
              )}

              <p className="mt-5 text-[1rem] leading-relaxed text-charcoal/85">
                {d.history ?? d.summary}
              </p>

              {!d.sourced && (
                <p className="mt-4 border-l-2 border-sandstone/50 pl-4 text-[0.875rem] italic leading-relaxed text-moss">
                  Not in the Department of Tourism&rsquo;s 2024 list — this is what the
                  photograph shows, and nothing more is confirmed.
                </p>
              )}

              <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openAsk(`Tell me about ${d.name} and how to fit it into a day.`);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-forest px-6 transition-colors duration-500 hover:bg-ghats"
                >
                  <span className="label text-ivory">Ask about this place</span>
                </button>

                {/* The card stays a button and keeps the quick view — inside
                    a carousel that is the better interaction, and it already
                    carries the place into the assistant. Now that
                    /explore/<slug> exists, the full page is one click on. */}
                <Link
                  href={`/explore/${d.slug}`}
                  onClick={onClose}
                  className="group inline-flex min-h-[44px] items-center gap-2 px-2"
                >
                  <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                    Full details
                  </span>
                  <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
                    <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </Link>

                {hasPoint && (
                  <a
                    href={mapsDirections(d.coords!)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[44px] items-center gap-2 px-2"
                  >
                    <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
                      Directions
                    </span>
                    <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
                      <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </a>
                )}
              </div>

              <p className="mt-5 text-[0.75rem] leading-relaxed text-charcoal/45">
                {d.sourced
                  ? "Source: Department of Tourism, Belagavi District (Jan–Dec 2024). No opening hours or entry fees are recorded."
                  : "No official record for this entry."}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
