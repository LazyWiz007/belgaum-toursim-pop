/**
 * Copy for the five Plan Your Trip pages.
 *
 * SOURCING. The department's 2024 list is the only source this project has,
 * and it contains no transport, no accommodation, no seasons and no fees.
 * So these pages carry three things and nothing else:
 *
 *  1. `intro` — framing only. No factual claims.
 *  2. `have` — what we can honestly show, all of it derived from the list
 *     itself (distances the descriptions state, the 13 taluks, visitor
 *     figures). Empty where there is nothing.
 *  3. `confirm` — the specific facts we have asked the department for.
 *
 *     NO LONGER RENDERED. It was shown on each page under "To be confirmed
 *     with the Department" until 2026-09-25, when the site went public: a
 *     visitor does not need our open questions, and a public list of what we
 *     have asked a government department for reads as an internal ticket
 *     that escaped. The data stays here because it is the brief, and losing
 *     it would lose the record of what is still missing.
 *
 * Nothing here may be replaced with a plausible-sounding guess. A wrong bus
 * timing or a hotel that does not exist sends a real person on a long drive
 * for nothing, and it is published under the state government's name.
 */

export type PlanPage = {
  slug: string;
  eyebrow: string;
  title: string;
  titleItalic: string;
  intro: string;
  /** Rendered as a lead-in above whatever data the page shows. Null if none. */
  have: string | null;
  confirm: string[];
};

export const PLAN_PAGES: Record<string, PlanPage> = {
  "how-to-reach": {
    slug: "how-to-reach",
    eyebrow: "Plan Your Trip",
    title: "How to reach",
    titleItalic: "Belagavi",
    intro:
      "Belagavi sits in Karnataka's north-west, on the Maharashtra and Goa borders. The district has an airport, a railway junction and the NH-48 running through it.",
    have:
      "The department sets out the three approaches below. Within the district, its 2024 list also records how far each place sits from its taluk town — about half the entries state a distance, and those appear on each destination's page.",
    confirm: [
      "Which airlines serve Belagavi (Sambra), and on which routes — the department names the airport but not its carriers.",
      "Journey times by road from Bengaluru, Hubballi, Pune and Goa.",
      "Whether the department wants distances quoted from Bengaluru, from Belagavi city, or from both.",
    ],
  },
  "where-to-stay": {
    slug: "where-to-stay",
    eyebrow: "Plan Your Trip",
    title: "Where to",
    titleItalic: "stay",
    intro:
      "Accommodation in the district ranges from Belagavi city to temple towns and the Ghats. None of it is recorded in the department's list.",
    have: null,
    confirm: [
      "Any department-run or KSTDC accommodation in the district, with contact details.",
      "Yatri nivas and dharamshala at the major pilgrimage sites — Saundatti Yellamma and Chinchali in particular, which together take over 40 lakh visitors a year.",
      "Whether the department wants private hotels listed at all, and if so on what basis they are selected.",
      "Homestays and any registered eco-tourism accommodation in the Ghats.",
    ],
  },
  "getting-around": {
    slug: "getting-around",
    eyebrow: "Plan Your Trip",
    title: "Getting around",
    titleItalic: "the district",
    intro:
      "Belagavi district is thirteen taluks and roughly 13,400 square kilometres. Most of its recorded places are villages rather than towns, and the distances between them are real.",
    have:
      "For local travel the department names auto-rickshaws and rural taxis, and says taxis, app cabs and autos wait at the airport. Beyond that, each destination page carries an estimated drive time to its nearest neighbours — straight-line distance multiplied for road, at an assumed average speed. They are estimates, labelled as such, and shown only where the coordinate is a real point rather than a taluk town centre.",
    confirm: [
      "Inter-taluk bus services, and whether any run usefully for a visitor rather than a commuter.",
      "Road condition and access advice for the Ghats sites, especially in monsoon.",
      "Any places that should not be attempted without a local guide.",
    ],
  },
  "best-time": {
    slug: "best-time",
    eyebrow: "Plan Your Trip",
    title: "Best time",
    titleItalic: "to visit",
    intro:
      "The district covers both the Western Ghats and the drier Deccan plain, so the right season depends on which part of it you are going to.",
    have:
      "The department gives two answers. Its Belagavi page says November to February; the practical-advice panel on the same page says October to March. Both are below, because choosing one would invent a certainty the source does not have.",
    confirm: [
      "Which of the department's two published seasons is correct — November to February, or October to March.",
      "A recommended season per region rather than for the district as a whole: the Ghats and the plains are not the same trip.",
      "Monsoon months, and which waterfall and Ghats sites are best or worst in them.",
      "Whether any sites close seasonally.",
      "Jatra and temple festival months at the major pilgrimage sites — these change the experience completely and are not in the list.",
    ],
  },
  itineraries: {
    slug: "itineraries",
    eyebrow: "Plan Your Trip",
    title: "Suggested",
    titleItalic: "itineraries",
    intro:
      "A route has to be built on real distances and real opening hours. The department has published eleven circuits of its own; this page points at them rather than inventing a twelfth.",
    have:
      "The department has already published eleven — single days through Gokak, Khanapur, Kittur, Saundatti and Ramdurg, two- and three-day runs across the district, and themed circuits. They are in its Complete Guide, linked from the homepage, and they are the routes to follow. Ask Belagavi will adapt one to your actual starting point and the time you have.",
    confirm: [
      "Opening hours for the sites on those circuits — the guide gives routes but not times.",
      "Whether the department wants its eleven circuits reproduced as pages on this site, or kept in the PDF.",
      "Whether temple sites have darshan timings that should shape the order of a day.",
    ],
  },
};

export const PLAN_ORDER = [
  "how-to-reach",
  "where-to-stay",
  "getting-around",
  "best-time",
  "itineraries",
] as const;
