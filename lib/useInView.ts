"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Reveals an element once, when it first enters the viewport.
 *
 * Deliberately one-shot: tiles that fade back out on scroll-up read as a
 * gimmick, not a camera move.
 */
export function useInView<T extends HTMLElement>(rootMargin = "-12% 0px -12% 0px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // No IntersectionObserver (or a very old browser): show everything rather
    // than leave the page permanently blank.
    if (typeof IntersectionObserver === "undefined") {
      // A one-shot capability fallback, not derived state: without an
      // observer nothing would ever reveal, so the page would stay blank.
      // It cannot move to initial state — the check differs between server
      // and client and would be a hydration mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, inView };
}

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Tracks the visitor's motion preference, live.
 *
 * `useSyncExternalStore` rather than useState + useEffect: matchMedia *is*
 * an external store, and this is what the hook is for. It reads the real
 * value during hydration instead of rendering `false` and correcting on the
 * next commit, so the hero never starts moving and then stops.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(MOTION_QUERY);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(MOTION_QUERY).matches,
    // The server cannot know. Assume motion is allowed; the client snapshot
    // corrects it before paint.
    () => false,
  );
}
