"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { MORE_MENU } from "@/content/official-links";
import { useLang } from "./LanguageProvider";
import { OVER_HERO_SHADOW } from "./nav-shadow";

/**
 * The header's "More" menu.
 *
 * Built as a WAI-ARIA *disclosure* navigation menu, not a `role="menu"`:
 * everything inside is a plain link to another page, and `menu`/`menuitem`
 * is for application commands. Marking links as menu items tells a screen
 * reader to expect arrow-key command semantics that do not exist here, and
 * suppresses the link role the user actually needs.
 *
 * It opens on click, never on hover alone. A hover-only menu cannot be
 * reached by a keyboard and does not exist on a touchscreen, where the first
 * tap would simply follow the button.
 *
 * Closing is handled three ways because each covers a case the others miss:
 * Escape (keyboard, returns focus to the button so the tab position is not
 * lost), pointer-down outside (mouse), and focus leaving the group (tabbing
 * past the last link, which fires no click and no keydown).
 */
export function MoreMenu({ solid }: { solid: boolean }) {
  const { t } = useLang();
  const tC = useTranslations("common");
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      // Without this the focus ring is left on a now-hidden link and the
      // next Tab starts from the top of the document.
      buttonRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    // `pointerdown`, not `click`: a click on a link inside fires after
    // navigation has begun, and the menu would still be open on return.
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="relative shrink-0"
      onBlur={(e) => {
        // Tabbing past the last link closes it. `relatedTarget` is null when
        // focus leaves the window entirely — that is not a reason to close.
        if (e.relatedTarget && !wrapRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        /* Explicit, because a <button> does not inherit `text-shadow` from
           the link row the way its <a> neighbours do — without this "More"
           was the one item in the header washing out over a bright sky. */
        style={solid ? undefined : OVER_HERO_SHADOW}
        className={[
          "label group relative inline-flex items-center gap-1.5 whitespace-nowrap py-1.5",
          "text-[0.8125rem] transition-colors duration-500",
          solid ? "text-charcoal/85 hover:text-forest" : "text-ivory hover:text-warm",
        ].join(" ")}
      >
        {t("nav.more")}
        <svg
          width="9"
          height="6"
          viewBox="0 0 13 8"
          fill="none"
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-500 ${open ? "-rotate-180" : ""}`}
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        >
          <path d="M1 1.5L6.5 6.5L12 1.5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left bg-turmeric transition-transform duration-500 ${
            open ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
          }`}
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        />
      </button>

      {/* `hidden` rather than opacity: an invisible panel that is still in
          the tab order is worse than no panel, and this one sits over page
          content that must stay clickable when it is shut.
 
          `textShadow: none` is not cosmetic. Over the hero, `Nav` puts a
          heavy dark text-shadow on the link row so ivory type survives a
          bright sky — and this panel is a child of that row, so every label
          inherited it and rendered dark-on-ivory with a black halo. It is
          the same trap `Nav` already documents for the masthead: an opaque
          plate inside the shadowed row has to opt out. */}
      <div
        id={panelId}
        hidden={!open}
        style={{ textShadow: "none" }}
        className="absolute right-0 top-[calc(100%+0.85rem)] z-[80] w-[17rem] overflow-hidden
                   rounded-sm border border-sandstone/40 bg-ivory"
      >
        <ul>
          {MORE_MENU.map((l, i) => (
            <li key={l.href} className={i > 0 ? "border-t border-sandstone/25" : undefined}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center justify-between gap-3 px-5 py-3
                           text-[0.9375rem] text-charcoal/85 transition-colors duration-300
                           hover:bg-sandstone/15 hover:text-forest"
              >
                {l.label}
                <svg
                  width="9"
                  height="9"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-turmeric"
                >
                  <path d="M4 2h6v6M10 2L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <span className="sr-only">{tC("opensNewTab")}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
