/**
 * Plan Your Trip — the practical entry points, and one featured itinerary.
 *
 * These are navigation labels rather than factual claims, so nothing here
 * needs sourcing. The pages they point at are built — see `app/plan/` and
 * `content/plan-pages.ts`, which holds their copy and their open questions.
 */

import type { PlanSlug } from "./plan-pages.ts";

/** Label and hint live in `plan.entries.<slug>` in `messages/en.json`. */
export type PlanEntry = {
  slug: PlanSlug;
  href: string;
  /** Key into the icon set in components/plan/PlanIcon.tsx. */
  icon: "plane" | "bed" | "bus" | "sun" | "map";
};

export const PLAN_ENTRIES: PlanEntry[] = [
  { slug: "how-to-reach", href: "/plan/how-to-reach", icon: "plane" },
  { slug: "where-to-stay", href: "/plan/where-to-stay", icon: "bed" },
  { slug: "getting-around", href: "/plan/getting-around", icon: "bus" },
  { slug: "best-time", href: "/plan/best-time", icon: "sun" },
  { slug: "itineraries", href: "/plan/itineraries", icon: "map" },
];

/**
 * The featured itinerary.
 *
 * The page exists (`app/plan/itineraries/weekend/page.tsx`) but deliberately
 * publishes no route: the places below are all in the department's 2024 list,
 * the day-by-day ordering is not, and it cannot be written honestly without
 * opening hours. TODO carried on that page's own To-be-confirmed block.
 */
export const FEATURED_ITINERARY = {
  href: "/plan/itineraries/weekend",
  media: "shabari-valley",
};

/**
 * Heritage.
 *
 * Every dynasty and date below is drawn from
 * "Belagavi_District_New_Tourist_Places_English_Official (1).pdf":
 *  - Rattas — Kamal Basadi (1204, Ratta King Kartavirya IV), Parasgad (10th c.),
 *    Chachadi agrahara (1124)
 *  - Kadambas — Kamala Narayana Temple, Degaon (1174, Goa Kadamba King
 *    Shivachitta Permadi)
 *  - Yadavas, Hoysalas, Bahmani Sultans, Adil Shahis, Marathas — Rajahamsagad
 *  - British — Rani Chennamma's revolt at Kittur (1824); the 39th Congress
 *    Session at Belagavi presided over by Gandhi (December 1924)
 *  - Chalukyan / Rashtrakuta / Dravidian styles — Saundatti Yellamma (1514)
 */
export const HERITAGE = {
  href: "/heritage",
  media: "heritage",
};
