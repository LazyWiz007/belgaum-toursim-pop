/**
 * Plan Your Trip — the practical entry points, and one featured itinerary.
 *
 * These are navigation labels rather than factual claims, so nothing here
 * needs sourcing. The pages they point at are built — see `app/plan/` and
 * `content/plan-pages.ts`, which holds their copy and their open questions.
 */

export type PlanEntry = {
  slug: string;
  label: string;
  /** One line, shown under the label on wider screens. */
  hint: string;
  href: string;
  /** Key into the icon set in components/plan/PlanIcon.tsx. */
  icon: "plane" | "bed" | "bus" | "sun" | "map";
};

export const PLAN_ENTRIES: PlanEntry[] = [
  { slug: "how-to-reach", label: "How to Reach", hint: "Air, rail and road", href: "/plan/how-to-reach", icon: "plane" },
  { slug: "where-to-stay", label: "Where to Stay", hint: "City and district", href: "/plan/where-to-stay", icon: "bed" },
  { slug: "getting-around", label: "Getting Around", hint: "Between the taluks", href: "/plan/getting-around", icon: "bus" },
  { slug: "best-time", label: "Best Time to Visit", hint: "Season by season", href: "/plan/best-time", icon: "sun" },
  { slug: "itineraries", label: "Suggested Itineraries", hint: "Two days and up", href: "/plan/itineraries", icon: "map" },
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
  title: "Weekend in Belagavi",
  summary:
    "Two days across the district — the basadi and the fort on the first, Saundatti and the falls on the second.",
  href: "/plan/itineraries/weekend",
  media: "shabari-valley",
  eyebrow: "Suggested Itinerary",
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
  eyebrow: "Our Heritage",
  title: "A meeting point of empires",
  titleItalic: "and cultures",
  body:
    "Rattas and Kadambas built here. Yadavas, Hoysalas, Bahmani Sultans, Adil Shahis and Marathas each held its forts in turn. The British met Rani Chennamma's revolt at Kittur in 1824, and Gandhi presided over the Congress at Belagavi in 1924 — the only session he ever chaired.",
  note:
    "Its temples borrow from Chalukyan, Rashtrakuta and Dravidian traditions, often in the same building.",
  cta: { label: "Explore Heritage", href: "/heritage" },
  media: "heritage",
  script: ["Not just a destination,", "a living history"],
};
