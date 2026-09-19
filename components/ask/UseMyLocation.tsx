"use client";

import { useState } from "react";
import type { LatLng } from "@/lib/geo";

/**
 * Location consent.
 *
 * Fires `getCurrentPosition` ONLY on tap. Never on page load — an unprompted
 * permission dialog is hostile, browsers penalise it, and on a government
 * site it is the sort of thing people rightly complain about.
 *
 * Coordinates are rounded to 3 decimals (~100 m) before they leave the
 * browser. Ranking places that are kilometres apart does not need street
 * precision, and the server never logs or stores them either way.
 *
 * State lives in the parent component only — no localStorage, no cookie.
 * Close the tab and it is gone.
 */

/** ~100 m. Enough to rank, not enough to identify a doorway. */
const PRECISION = 3;

type Props = {
  location: LatLng | null;
  onChange: (l: LatLng | null) => void;
};

export function UseMyLocation({ location, onChange }: Props) {
  const [state, setState] = useState<"idle" | "asking" | "denied" | "unsupported">("idle");

  function request() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setState("unsupported");
      return;
    }
    setState("asking");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          lat: Number(pos.coords.latitude.toFixed(PRECISION)),
          lng: Number(pos.coords.longitude.toFixed(PRECISION)),
        });
        setState("idle");
      },
      () => setState("denied"),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  if (location) {
    return (
      <div className="flex items-center gap-2 text-[0.8125rem] text-moss">
        <Pin className="shrink-0 text-turmeric" />
        <span className="font-medium">Using your location</span>
        <button
          type="button"
          onClick={() => {
            onChange(null);
            setState("idle");
          }}
          className="ml-auto min-h-[44px] px-2 font-semibold text-charcoal/70 underline underline-offset-2 transition-colors hover:text-forest sm:min-h-0"
        >
          Clear
        </button>
      </div>
    );
  }

  if (state === "denied" || state === "unsupported") {
    return (
      <p className="text-[0.8125rem] leading-snug text-moss">
        {state === "denied"
          ? "Location is blocked in your browser — just tell me which town you're in."
          : "Your browser can't share location — just tell me which town you're in."}
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={request}
      disabled={state === "asking"}
      className="inline-flex min-h-[44px] items-center gap-2 text-[0.8125rem] font-semibold text-forest transition-colors hover:text-turmeric disabled:opacity-60 sm:min-h-0 sm:py-1"
    >
      <Pin className="shrink-0 text-turmeric" />
      {state === "asking" ? "Waiting for permission…" : "Use my location"}
    </button>
  );
}

function Pin({ className = "" }: { className?: string }) {
  return (
    <svg width="13" height="16" viewBox="0 0 13 16" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6.5 15S12 9.8 12 6.2A5.5 5.5 0 1 0 1 6.2C1 9.8 6.5 15 6.5 15z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="6.5" cy="6" r="2" fill="currentColor" />
    </svg>
  );
}
