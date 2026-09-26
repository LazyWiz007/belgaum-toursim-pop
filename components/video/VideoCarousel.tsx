"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHANNEL, FEATURED_VIDEOS, watchUrl, thumbUrl } from "@/content/videos";
import { useTranslations } from "next-intl";

/**
 * The department's films, as a scrollable row.
 *
 * Scroll-snap rather than a JS carousel. The row is a real horizontally
 * scrolling list, so a trackpad, a touchscreen, a scrollbar and the keyboard
 * all work without us writing any of it; the arrows only nudge
 * `scrollLeft`. A transform-based carousel would have to re-implement every
 * one of those and would break the moment it disagreed with the browser.
 *
 * Each card is a plain link to YouTube. Nothing is embedded: an iframe per
 * card would load YouTube's player, and its cookies, for every visitor who
 * scrolls past — on a government homepage, before anyone has chosen to watch
 * anything. The thumbnails are our own copies for the same reason.
 */
export function VideoCarousel() {
  const t = useTranslations("films");
  const railRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const sync = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 2);
    // A pixel of slack: fractional widths mean this rarely lands exactly.
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [sync]);

  const nudge = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    // One card plus its gap, so a press always lands on a card edge.
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section
      aria-labelledby="films-heading"
      className="relative overflow-hidden bg-forest text-ivory"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-24 sm:px-8 sm:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-warm">{t("kicker")}</p>
            <h2
              id="films-heading"
              className="mt-4 font-serif font-medium leading-[1.08]"
              style={{ fontSize: "clamp(2rem, 4.4vw, 3.25rem)" }}
            >
              {/* Not "before you go": Publications, two sections down, is
                  already "Read the district / before you go", and the same
                  construction twice on one page reads as a template. */}
              {t("headingA")}
              <span className="block italic font-normal text-warm">{t("headingB")}</span>
            </h2>
          </div>

          {/* Arrows are a convenience on top of a scrollable row, so they are
              hidden from assistive tech — a screen reader user reaches the
              same links by tabbing, and a second set of controls for that is
              noise. They are hidden on touch, where you just swipe. */}
          <div aria-hidden="true" className="hidden items-center gap-2.5 sm:flex">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                tabIndex={-1}
                onClick={() => nudge(dir)}
                disabled={dir === -1 ? atStart : atEnd}
                className="flex h-11 w-11 items-center justify-center rounded-full border
                           border-ivory/30 text-ivory transition-all duration-500
                           hover:border-warm hover:text-warm disabled:opacity-30
                           disabled:hover:border-ivory/30 disabled:hover:text-ivory"
              >
                <svg width="13" height="9" viewBox="0 0 13 9" fill="none">
                  <path
                    d={dir === 1 ? "M8.5 1L12 4.5L8.5 8M12 4.5H0" : "M4.5 1L1 4.5L4.5 8M1 4.5h12"}
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
              </button>
            ))}
          </div>
        </div>

        <ul
          ref={railRef}
          className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4
                     [-ms-overflow-style:none] [scrollbar-width:none]
                     [&::-webkit-scrollbar]:hidden"
        >
          {FEATURED_VIDEOS.map((v) => (
            <li key={v.id} className="w-[17rem] shrink-0 snap-start sm:w-[21rem]">
              <a
                href={watchUrl(v.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
              >
                <div className="relative aspect-video overflow-hidden bg-forest/40">
                  <img
                    src={thumbUrl(v.id)}
                    alt=""
                    width={640}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-[1.05]"
                    style={{ transitionTimingFunction: "var(--ease-cine)" }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-forest/25
                               transition-colors duration-500 group-hover:bg-forest/10"
                  >
                    <span
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-ivory/90
                                 transition-transform duration-500 group-hover:scale-110"
                    >
                      <svg width="16" height="18" viewBox="0 0 16 18" fill="none" className="ml-1 text-forest">
                        <path d="M1 1.5v15l14-7.5z" fill="currentColor" />
                      </svg>
                    </span>
                  </span>
                </div>
                <p className="mt-4 font-serif text-[1.25rem] leading-tight text-ivory transition-colors duration-500 group-hover:text-warm">
                  {v.place}
                </p>
                <p className="label mt-2 text-ivory/50">
                  Watch on YouTube
                  <span className="sr-only"> (opens in a new tab)</span>
                </p>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-ivory/15 pt-8">
          <a
            href={CHANNEL.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-[44px] items-center gap-3 rounded-full bg-turmeric
                       px-6 py-3 text-forest transition-colors duration-500 hover:bg-warm"
          >
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden="true">
              <path
                d="M19.2 2.2a2.5 2.5 0 0 0-1.76-1.77C15.88 0 10 0 10 0S4.12 0 2.56.43A2.5 2.5 0 0 0 .8 2.2C.38 3.77.38 7 .38 7s0 3.23.42 4.8a2.5 2.5 0 0 0 1.76 1.77C4.12 14 10 14 10 14s5.88 0 7.44-.43a2.5 2.5 0 0 0 1.76-1.77c.42-1.57.42-4.8.42-4.8s0-3.23-.42-4.8z"
                fill="currentColor"
              />
              <path d="M8.1 10V4l5.2 3z" fill="#f5f1e7" />
            </svg>
            <span className="label">{t("subscribe")}</span>
            <span className="sr-only">
              — {CHANNEL.name}, opens in a new tab
            </span>
          </a>

          <p className="max-w-md text-[0.9375rem] leading-relaxed text-ivory/65">
            These films are the District Administration and Tourism
            Department&rsquo;s own, on{" "}
            <a
              href={CHANNEL.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-warm underline decoration-turmeric decoration-2 underline-offset-2 transition-colors hover:text-ivory"
            >
              {CHANNEL.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            . Subscribing there is the best way to see new ones.
          </p>
        </div>
      </div>
    </section>
  );
}
