"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { HERO_SLIDES, SLIDE_DURATION } from "@/content/hero";
import { useReducedMotion } from "@/lib/useInView";
import { HeroSlide } from "./HeroSlide";
import { HeroCaption } from "./HeroCaption";
import { HeroIntro } from "./HeroIntro";
import { HeroProgress } from "./HeroProgress";
import { ScrollCue } from "./ScrollCue";

export function HeroCarousel() {
  const t = useTranslations("hero");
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
      aria-label={t("featuredDestinations")}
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

      {/* Below `lg` the masthead and the caption share ONE column, instead of
          the masthead being centred in the whole frame while the caption is
          pinned to its bottom edge. Two independently positioned blocks in a
          100svh box collide once the box is short enough, and measured on a
          phone they did: 49px of clearance at 812px tall, and overlapping
          below about 720px — which is an ordinary phone with the browser's
          bars showing. In one column they cannot overlap at any height.

          From `lg` the caption returns to the bottom edge and the masthead to
          the true centre of the frame. That is the intended composition and
          there is height enough for it to be safe. */}
      <div className="relative z-10 flex h-full flex-col">
        <div className="pointer-events-none flex flex-1 items-center justify-center px-4 sm:px-8">
          <div className="pointer-events-auto w-full max-w-[52rem] pb-6 sm:pb-16">
            <HeroIntro />
          </div>
        </div>

        {/* Foot of the frame: the photograph's caption on the left, the
            carousel's progress on the right. Extra bottom padding on phones
            so the row clears the floating Ask Belagavi pill. */}
        <div className="shrink-0 lg:absolute lg:inset-x-0 lg:bottom-0">
          <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-20 sm:gap-6 sm:px-8 sm:pb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <HeroCaption slide={slide} />

            {/* Transport controls: pause sits WITH the progress indicator,
                not on its own line.

                It was `order-first` on mobile, which stacked it above the
                caption — where it landed alone in the gap between the hero's
                call to action and the caption and read as stray debris.
                Grouping it with progress is also where a viewer expects a
                pause control to be. */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* WCAG 2.2.2: the clips loop well past five seconds and the
                  slides advance on their own, so there has to be a way to
                  stop them — on a phone most of all, since that is where
                  most of this site's visitors are. Hidden under reduced
                  motion only: nothing is moving, so there is nothing to
                  pause.

                  On a phone it drops the ring and reads as one more mark in
                  the progress row instead of a button floating over the
                  photograph. The 44px target is unchanged. */}
              {!reduced && (
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-pressed={userPaused}
                  aria-label={userPaused ? t("play") : t("pause")}
                  className="-ml-2.5 flex h-11 w-9 shrink-0 items-center justify-center rounded-full
                             text-ivory/70 transition-colors duration-500 hover:text-warm
                             sm:ml-0 sm:w-11 sm:border sm:border-ivory/35 sm:text-ivory
                             sm:hover:border-warm"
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
      </div>

      <ScrollCue />

      {/* Screen readers get the state change; sighted users get the animation. */}
      <p className="sr-only" aria-live="polite">
        {t("slideStatus", { n: index + 1, total: HERO_SLIDES.length, name: slide.name })}
      </p>
    </section>
  );
}
