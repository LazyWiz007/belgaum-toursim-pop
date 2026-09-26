/**
 * The five Plan Your Trip pages — their order, and nothing else.
 *
 * The copy moved to `planPages.*` in `messages/en.json` on 2026-09-25, with
 * the rest of the site's own writing. What stays here is structure: which
 * pages exist and the order they read in, which is a routing fact rather than
 * a piece of text.
 *
 * SOURCING, which the copy is still bound by. The department's 2024 list is
 * the only source this project has, and it contains no transport, no
 * accommodation, no seasons and no fees. So each page carries three things:
 *
 *  1. `intro` — framing only. No factual claims.
 *  2. `have` — what we can honestly show, all of it derived from the list
 *     itself (distances the descriptions state, the 13 taluks, visitor
 *     figures). Absent where there is nothing.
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

export const PLAN_ORDER = [
  "how-to-reach",
  "where-to-stay",
  "getting-around",
  "best-time",
  "itineraries",
] as const;

export type PlanSlug = (typeof PLAN_ORDER)[number];

/**
 * What we have asked the Department of Tourism for, per page.
 *
 * ⚠️ **NOT RENDERED, and NOT translated.** It was shown under "To be confirmed
 * with the Department" until 2026-09-25; a public list of open questions to a
 * government department reads as an internal ticket that escaped rather than as
 * candour. It lives here rather than in `messages/en.json` for exactly that
 * reason — it is the brief for what the department still owes us, not interface
 * copy, so it is data and there is nothing to translate. It was briefly in the
 * catalogue while the block still rendered, and came back when main removed it.
 *
 * Keep it current. Losing it would lose the record of what is still missing.
 */
export const PLAN_CONFIRM: Record<PlanSlug, string[]> = {
  "how-to-reach": [
    "Which airlines serve Belagavi (Sambra), and on which routes — the department names the airport but not its carriers.",
    "Journey times by road from Bengaluru, Hubballi, Pune and Goa.",
    "Whether the department wants distances quoted from Bengaluru, from Belagavi city, or from both.",
  ],
  "where-to-stay": [
    "Any department-run or KSTDC accommodation in the district, with contact details.",
    "Yatri nivas and dharamshala at the major pilgrimage sites — Saundatti Yellamma and Chinchali in particular, which together take over 40 lakh visitors a year.",
    "Whether the department wants private hotels listed at all, and if so on what basis they are selected.",
    "Homestays and any registered eco-tourism accommodation in the Ghats.",
  ],
  "getting-around": [
    "Inter-taluk bus services, and whether any run usefully for a visitor rather than a commuter.",
    "Road condition and access advice for the Ghats sites, especially in monsoon.",
    "Any places that should not be attempted without a local guide.",
  ],
  "best-time": [
    "Which of the department’s two published seasons is correct — November to February, or October to March.",
    "A recommended season per region rather than for the district as a whole: the Ghats and the plains are not the same trip.",
    "Monsoon months, and which waterfall and Ghats sites are best or worst in them.",
    "Whether any sites close seasonally.",
    "Jatra and temple festival months at the major pilgrimage sites — these change the experience completely and are not in the list.",
  ],
  "itineraries": [
    "Opening hours for the sites on those circuits — the guide gives routes but not times.",
    "Whether the department wants its eleven circuits reproduced as pages on this site, or kept in the PDF.",
    "Whether temple sites have darshan timings that should shape the order of a day.",
  ],
};
