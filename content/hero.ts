import { bySlug } from "./destinations.ts";

/**
 * A hero slide's visual is one of three things, and the component doesn't
 * care which. Today all five are `video` — short, silent, looping cuts made
 * by `scripts/prepare-video.mjs`, which drops the first ten seconds of each
 * source clip at encode time so the browser never downloads them.
 *
 * `image` and `youtube` remain supported: switching a slide is a one-line
 * change here and nothing else.
 */
export type HeroMedia =
  | { kind: "image"; slug: string }
  | { kind: "video"; slug: string }
  | { kind: "youtube"; id: string; poster: string };

/** Keys into `hero.slides.*`; closed so a mismatch is a compile error. */
export type HeroSlug =
  | "saundatti-fort"
  | "rajahamsagad-fort"
  | "western-ghats"
  | "kothali"
  | "sri-kshetra";

export type HeroSlide = {
  slug: HeroSlug;
  /**
   * The department's own name for the place, from `content/destinations.ts`.
   * The slide's kicker and description are ours, and live in `hero.slides.*`
   * in `messages/en.json` — the component looks them up by this slug.
   */
  name: string;
  href: string;
  media: HeroMedia;
};

/**
 * How long each slide holds, in ms.
 *
 * Longer than it was for stills. The clips run 20 seconds, and cutting away
 * after seven made the footage feel like a flicker rather than a shot.
 */
export const SLIDE_DURATION = 11000;

/**
 * Reuses the sourced name from content/destinations.ts.
 *
 * The destination slug and the video slug are separate arguments: the video
 * files are named after the source clips, while destination slugs come from
 * the department's own naming (Saundatti, not Savadatti; Rajahamsagad, not
 * Yellur). Conflating them broke the lookup when the official list landed.
 */
function fromDestination(slug: HeroSlug, videoSlug: string): HeroSlide {
  const d = bySlug(slug);
  if (!d) throw new Error(`Hero slide references unknown destination: ${slug}`);
  return {
    slug,
    name: d.name,
    href: `/explore/${slug}`,
    media: { kind: "video", slug: videoSlug },
  };
}

export const HERO_SLIDES: HeroSlide[] = [
  fromDestination("saundatti-fort", "savadatti-fort"),
  fromDestination("rajahamsagad-fort", "yellur-fort"),
  fromDestination("western-ghats", "western-ghats"),
  fromDestination("kothali", "shantigiri"),
  // Not in the department's 2024 list under this name — the copy describes
  // only what the footage shows. See the `todo` in content/destinations.ts.
  {
    slug: "sri-kshetra",
    name: "Sri Kshetra",
    href: "/explore/sri-kshetra",
    media: { kind: "video", slug: "sri-kshetra" },
  },
];
