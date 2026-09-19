"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroSlide as Slide } from "@/content/hero";
import { Frame } from "@/components/media/Frame";

type Props = {
  slide: Slide;
  active: boolean;
  /** True for the slide showing and the one after it. */
  near: boolean;
  priority: boolean;
  animate: boolean;
};

/**
 * One full-bleed frame.
 *
 * The three media kinds are interchangeable, so switching a slide between a
 * still, a local clip and a hosted embed is a change in content/hero.ts and
 * nothing else.
 */
export function HeroSlide({ slide, active, near, priority, animate }: Props) {
  return (
    <div
      className="absolute inset-0 transition-opacity ease-linear"
      style={{
        opacity: active ? 1 : 0,
        // Long crossfade. The push underneath continues through it, so the
        // camera never appears to stop between slides.
        transitionDuration: "1400ms",
      }}
      aria-hidden={!active}
    >
      <div
        className="h-full w-full will-change-transform"
        style={
          animate
            ? {
                transform: active ? "scale(1.08)" : "scale(1)",
                transition: "transform 13000ms linear",
              }
            : undefined
        }
      >
        {slide.media.kind === "image" && (
          <Frame slug={slide.media.slug} sizes="100vw" priority={priority} className="h-full w-full" />
        )}

        {slide.media.kind === "video" && (
          <HeroVideo slug={slide.media.slug} active={active} near={near} priority={priority} />
        )}

        {slide.media.kind === "youtube" && (
          <iframe
            title={slide.name}
            src={`https://www.youtube-nocookie.com/embed/${slide.media.id}?autoplay=${
              active ? 1 : 0
            }&mute=1&loop=1&controls=0&playlist=${slide.media.id}`}
            allow="autoplay; encrypted-media"
            className="pointer-events-none h-full w-full scale-[1.35] object-cover"
          />
        )}
      </div>
    </div>
  );
}

/**
 * A background clip.
 *
 * Two things matter here and both are about bytes:
 *
 *  1. **Only nearby slides get a `src` at all.** Five 1920px clips mounted at
 *     once would pull ~34 MB before the visitor has done anything. The source
 *     is attached to the showing slide and the next one, and dropped again
 *     once a slide falls out of range.
 *  2. **The rendition is chosen once, on mount, by viewport width.** A
 *     `<source media="...">` inside `<video>` is not reliably honoured by
 *     browsers — unlike inside `<picture>` — so matching is done in JS.
 *
 * The poster frame paints immediately either way, so a slide is never black
 * while its clip buffers.
 */
function HeroVideo({
  slug,
  active,
  near,
  priority,
}: {
  slug: string;
  active: boolean;
  near: boolean;
  priority: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [width, setWidth] = useState<1280 | 1920 | null>(null);

  useEffect(() => {
    setWidth(window.matchMedia("(min-width: 1024px)").matches ? 1920 : 1280);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!active) {
      el.pause();
      el.currentTime = 0;
      return;
    }

    // The src is attached in the same commit that runs this effect, so the
    // first play() lands before the element has anything to play and is
    // dropped. Try immediately for the already-buffered case, and again on
    // `canplay` for the freshly-attached one.
    //
    // Autoplay can also be refused outright (low power mode, for one). The
    // poster stays up if it is, which is a perfectly good still.
    const tryPlay = () => {
      el.play().catch(() => {});
    };
    tryPlay();
    el.addEventListener("canplay", tryPlay);
    return () => el.removeEventListener("canplay", tryPlay);
  }, [active, width]);

  const poster = `/media/video/${slug}-poster.jpg`;

  return (
    <video
      ref={ref}
      poster={poster}
      src={width && near ? `/media/video/${slug}-${width}.mp4` : undefined}
      muted
      loop
      playsInline
      preload={priority ? "auto" : "none"}
      aria-hidden="true"
      className="h-full w-full object-cover"
    />
  );
}
