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
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const touchStart = useRef<number | null>(null);

  const go = useCallback((next: number) => {
    setIndex(((next % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  // Autoplay. Off entirely under reduced motion — an unrequested 7-second
  // cycle is exactly the kind of movement that setting exists to stop.
  useEffect(() => {
    if (paused || reduced) return;
    const t = setTimeout(() => go(index + 1), SLIDE_DURATION);
    return () => clearTimeout(t);
  }, [index, paused, reduced, go]);

  // Don't animate against a tab nobody is looking at.
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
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
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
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
          <HeroProgress
            count={HERO_SLIDES.length}
            index={index}
            duration={SLIDE_DURATION}
            paused={paused || reduced}
            onSelect={go}
            labels={HERO_SLIDES.map((s) => s.name)}
          />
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
