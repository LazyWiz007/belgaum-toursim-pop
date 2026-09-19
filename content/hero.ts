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

export type HeroSlide = {
  slug: string;
  /** Small uppercase line above the name. */
  kicker: string;
  name: string;
  /** Two lines at most — the footage is doing the talking. */
  description: string;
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
function fromDestination(
  slug: string,
  videoSlug: string,
  kicker: string,
  description: string,
): HeroSlide {
  const d = bySlug(slug);
  if (!d) throw new Error(`Hero slide references unknown destination: ${slug}`);
  return {
    slug,
    kicker,
    name: d.name,
    description,
    href: `/explore/${slug}`,
    media: { kind: "video", slug: videoSlug },
  };
}

export const HERO_SLIDES: HeroSlide[] = [
  fromDestination(
    "saundatti-fort",
    "savadatti-fort",
    "Saundatti Taluk",
    "Four bastions still ring the hilltop temple, raised by the Sirasangi Desai in 1751.",
  ),
  fromDestination(
    "rajahamsagad-fort",
    "yellur-fort",
    "Belagavi Taluk",
    "Two and a half thousand feet up. Yadavas, Hoysalas, Adil Shahis and Marathas each held this hill.",
  ),
  fromDestination(
    "western-ghats",
    "western-ghats",
    "Khanapur Taluk",
    "The range along the district's western edge — waterfalls, forest and the Goa border beyond.",
  ),
  fromDestination(
    "kothali",
    "shantigiri",
    "Chikkodi Taluk",
    "A Jain tirtha at Kothali, where a twenty-one-foot Shantinath stands in marble.",
  ),
  // Not in the department's 2024 list under this name — the copy describes
  // only what the footage shows. See the `todo` in content/destinations.ts.
  {
    slug: "sri-kshetra",
    kicker: "Belagavi District",
    name: "Sri Kshetra",
    description: "A pilgrimage ground in the district, filmed from the air at first light.",
    href: "/explore/sri-kshetra",
    media: { kind: "video", slug: "sri-kshetra" },
  },
];
