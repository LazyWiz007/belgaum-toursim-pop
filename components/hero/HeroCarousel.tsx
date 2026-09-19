"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HERO_SLIDES, SLIDE_DURATION } from "@/content/hero";
import { useReducedMotion } from "@/lib/useInView";
import { HeroSlide } from "./HeroSlide";
import { HeroCaption } from "./HeroCaption";
import { HeroIntro } from "./HeroIntro";
import { HeroProgress } from "./HeroProgress";
import { ScrollCue } from "./ScrollCue";

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  /**
   * Two kinds of pause, deliberately separate.
   *
   * `hoverPaused` is incidental — pointer over the hero, or the tab hidden.
   * `userPaused` is a decision. Folding them together would mean moving the
   * mouse off the hero silently restarted something the visitor had chosen
   * to stop.
   */
  const [hoverPaused, setHoverPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const reduced = useReducedMotion();

  /** Everything stops: slides and video. The visitor's intent, or the OS's. */
  const halted = userPaused || reduced;
  /** The slide timer additionally yields to hover and hidden tabs. */
  const timerPaused = halted || hoverPaused;
  const touchStart = useRef<number | null>(null);

  const go = useCallback((next: number) => {
    setIndex(((next % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  // Autoplay. Off entirely under reduced motion — an unrequested 7-second
  // cycle is exactly the kind of movement that setting exists to stop.
  useEffect(() => {
    if (timerPaused) return;
    const t = setTimeout(() => go(index + 1), SLIDE_DURATION);
    return () => clearTimeout(t);
  }, [index, timerPaused, go]);

  // Don't animate against a tab nobody is looking at.
  useEffect(() => {
    const onVisibility = () => setHoverPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  const slide = HERO_SLIDES[index];

  return (
    <section
      id="top"
      aria-label="Featured destinations"
      aria-roledescription="carousel"
      className="relative h-[100svh] w-full overflow-hidden bg-forest"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStart.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
        touchStart.current = null;
      }}
    >
      {/* Every frame stays mounted and crossfades. Unmounting would mean
          re-decoding the image on each pass and a visible flash. */}
      {HERO_SLIDES.map((s, i) => (
        <HeroSlide
          key={s.slug}
          slide={s}
          active={i === index}
          // Only the showing slide and the next one hold a video source;
          // five 1920px clips mounted at once is ~34 MB of background
          // downloads nobody asked for.
          near={i === index || i === (index + 1) % HERO_SLIDES.length}
          priority={i === 0}
          animate={!reduced}
          playing={!halted}
        />
      ))}

      {/* Legibility scrim, in three parts: a vignette under the centred
          masthead, a band along the foot for the caption and controls, and a
          wedge from the left where the caption text is densest. These frames
          are bright daylight over pale stone and ivory type simply disappears
          on them — but the corners stay comparatively open, which is what
          keeps natural light the dominant impression rather than a flat
          dark overlay. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 58% at 50% 44%, rgba(14,34,25,0.66) 0%, rgba(14,34,25,0.44) 46%, rgba(14,34,25,0.12) 78%, rgba(14,34,25,0) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(14,34,25,0.86) 0%, rgba(14,34,25,0.56) 13%, rgba(14,34,25,0.22) 27%, rgba(14,34,25,0) 46%)",
        }}
      />
      {/* The caption sits bottom-left again, so the wedge that supports it
          comes back with it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(14,34,25,0.5) 0%, rgba(14,34,25,0.18) 26%, rgba(14,34,25,0) 52%)",
        }}
      />

      {/* The masthead owns the centre of the frame, and nothing else does. */}
      <div className="pointer-events-none relative z-10 flex h-full items-center justify-center px-4 sm:px-8">
        <div className="pointer-events-auto w-full max-w-[52rem] pb-24 sm:pb-16">
          <HeroIntro />
        </div>
      </div>

      {/* Foot of the frame: the photograph's caption on the left, the
          carousel's progress on the right. Extra bottom padding on phones so
          the row clears the floating Ask Belagavi pill. */}
      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 pb-24 sm:px-8 sm:pb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <HeroCaption slide={slide} />

          {/* Transport controls: pause sits WITH the progress indicator, not
              on its own line.
 
              It was `order-first` on mobile, which stacked it above the
              caption — where it landed alone in the gap between the hero's
              call to action and the caption and read as stray debris.
              Grouping it with progress is also where a viewer expects a
              pause control to be. */}
          <div className="flex items-center gap-4">
            {/* WCAG 2.2.2: the clips loop well past five seconds, so there
                has to be a way to stop them. Hidden under reduced motion —
                nothing is moving, so there is nothing to pause. */}
            {!reduced && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-pressed={userPaused}
                aria-label={userPaused ? "Play the hero slideshow" : "Pause the hero slideshow"}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full
                           border border-ivory/35 text-ivory transition-colors duration-500
                           hover:border-warm hover:text-warm"
                style={{ transitionTimingFunction: "var(--ease-cine)" }}
              >
                {userPaused ? (
                  <svg width="13" height="14" viewBox="0 0 13 14" fill="currentColor" aria-hidden="true">
                    <path d="M2 1.5v11l9-5.5z" />
                  </svg>
                ) : (
                  <svg width="11" height="14" viewBox="0 0 11 14" fill="currentColor" aria-hidden="true">
                    <rect x="0.5" y="1" width="3.5" height="12" rx="0.5" />
                    <rect x="7" y="1" width="3.5" height="12" rx="0.5" />
                  </svg>
                )}
              </button>
            )}

            <HeroProgress
              count={HERO_SLIDES.length}
              index={index}
              duration={SLIDE_DURATION}
              paused={timerPaused}
              onSelect={go}
              labels={HERO_SLIDES.map((s) => s.name)}
            />
          </div>
        </div>
      </div>

      <ScrollCue />

      {/* Screen readers get the state change; sighted users get the animation. */}
      <p className="sr-only" aria-live="polite">
        Slide {index + 1} of {HERO_SLIDES.length}: {slide.name}
      </p>
    </section>
  );
}
