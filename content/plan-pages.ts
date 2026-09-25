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
 * Nothing there may be replaced with a plausible-sounding guess. A wrong bus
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
