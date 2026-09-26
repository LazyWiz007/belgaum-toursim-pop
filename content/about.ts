/**
 * About Belagavi.
 *
 * SOURCING — a second source enters the project here.
 *
 * Until now the only source was the department's 2024 PDF, which is a table
 * of places and visitor counts and contains no narrative about the city at
 * all. Everything in this file comes from the department's own website,
 * https://karnatakatourism.org/en/destinations/belagavi and its About Us and
 * Kittur Utsava pages, read on 2026-09-20.
 *
 * That is still a departmental source, so it clears the CLAUDE.md rule
 * against invented content. Two cautions, both deliberate:
 *
 *  1. These are FACTS lifted from that page, re-expressed in our own words.
 *     Their marketing copy is not reproduced verbatim — it is written in a
 *     different voice from this site, and republishing another site's prose
 *     wholesale needs sign-off even when the publisher is the same client.
 *  2. Where their own pages disagree with each other, we say so rather than
 *     pick one. See `BEST_TIME`.
 */

/**
 * The order the narrative reads in. The headings and bodies themselves are
 * `about.story.*` and `about.gettingHere.*` in `messages/en.json` — these
 * arrays are sequence, which is structure, not text.
 */
export const STORY_ORDER = ["bambooVillage", "transition", "freedomStruggle", "today"] as const;
export const GETTING_HERE_ORDER = ["air", "rail", "road"] as const;

export const SOURCE_URL = "https://karnatakatourism.org/en/destinations/belagavi";
export const SOURCE_READ = "20 September 2026";

/** Verbatim from the department's own site footer — not our invention. */
export const DEPARTMENT = {
  name: "Department of Tourism, Government of Karnataka",
  address: "5th Floor, Indhana Bhavan, Race Course Road, Bengaluru 560 009, Karnataka, India",
  phone: "+91-80-2235-2828",
  phoneHref: "tel:+918022352828",
  email: "feedback@karnatakatourism.org",
  site: "https://karnatakatourism.org",
};

/**
 * The Belagavi DISTRICT office — as opposed to the statewide head office
 * above. From belagavitourism.com, the district's own site, read
 * 2026-09-20. `/about` had been asking for exactly this.
 */
export const DISTRICT_OFFICE = {
  name: "Office of the Deputy Director, Department of Tourism, Belagavi District",
  address:
    "Suvarna Soudha Building, East Gate, Basement Floor TP-14, Halaga, Belagavi 590020",
  phone: "0831-2470879",
  phoneHref: "tel:+918312470879",
  email: "ddtourismb@gmail.com",
  site: "https://belagavitourism.com",
};

/*
 * The narrative that used to live here — STORY, GETTING_HERE, GETTING_AROUND
 * and BEST_TIME — moved to `about.*` in `messages/en.json` on 2026-09-25.
 *
 * It was always our own writing: facts lifted from the department's pages and
 * re-expressed in this site's voice rather than reproduced, which is exactly
 * the text the catalogue is for. The sourcing rules above still bind it, and
 * BEST_TIME still carries both of the department's contradictory answers
 * (`about.bestTime.overview` and `.practical`) rather than choosing one.
 *
 * What stays here is not prose: the source URL and the date it was read, and
 * the two offices' names, addresses, phone numbers and email addresses.
 */
