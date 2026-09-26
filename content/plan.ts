/**
 * Plan Your Trip — where the homepage's entry points lead.
 *
 * Only routing and assets are left here: slugs, hrefs, icon names, media
 * slugs. Every word moved to `messages/en.json` on 2026-09-25 — the entry
 * labels and hints to `plan.entries.*`, the featured itinerary to
 * `plan.featured.*`, the homepage heritage band to `heritage.teaser.*`.
 *
 * The sourcing rules that governed that copy live with the pages it belongs
 * to; see the header of `content/plan-pages.ts`.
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
 * The featured itinerary. Copy: `plan.featured.*`.
 *
 * The page exists (`app/plan/itineraries/weekend/page.tsx`) but deliberately
 * publishes no route: the places it names are all in the department's 2024
 * list, the day-by-day ordering is not, and it cannot be written honestly
 * without opening hours. TODO carried on that page's own To-be-confirmed
 * block.
 */
export const FEATURED_ITINERARY = {
  href: "/plan/itineraries/weekend",
  media: "shabari-valley",
};

/**
 * The homepage heritage band. Copy: `heritage.teaser.*` in `messages/en.json`.
 *
 * ── SOURCING FOR `heritage.teaser.body` AND `.note` ─────────────────────
 *
 * The copy moved to the catalogue, which cannot hold comments, so its
 * provenance stays here. Every dynasty and date in it is drawn from
 * "Belagavi_District_New_Tourist_Places_English_Official (1).pdf":
 *  - Rattas — Kamal Basadi (1204, Ratta King Kartavirya IV), Parasgad (10th c.),
 *    Chachadi agrahara (1124)
 *  - Kadambas — Kamala Narayana Temple, Degaon (1174, Goa Kadamba King
 *    Shivachitta Permadi)
 *  - Yadavas, Hoysalas, Bahmani Sultans, Adil Shahis, Marathas — Rajahamsagad
 *  - British — Rani Chennamma's revolt at Kittur (1824); the 39th Congress
 *    Session at Belagavi presided over by Gandhi (December 1924)
 *  - Chalukyan / Rashtrakuta / Dravidian styles — Saundatti Yellamma (1514)
 *
 * Do not edit those sentences in `en.json` without checking them back against
 * that PDF.
 */
export const HERITAGE = {
  href: "/heritage",
  media: "heritage",
};
