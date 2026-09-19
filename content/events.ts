/**
 * Events & Stories.
 *
 * SOURCING, same rule as content/destinations.ts. The department's 2024 list
 * names two district events — "The place receives special attention during
 * Kittur Utsava and Kannada Rajyotsava" (Bailhongal, Rani Chennamma Samadhi).
 * Both are below.
 *
 * It gives no dates for either. Kannada Rajyotsava is 1 November statewide,
 * which is not in dispute, but the district's own programme around it is not
 * in the source — so the card carries the statewide date and says so. Kittur
 * Utsava's dates are not stated anywhere available here and are left as TBC
 * rather than guessed. A wrong festival date sends someone on a long drive
 * for nothing.
 */

export type EventCard = {
  slug: string;
  title: string;
  summary: string;
  href: string;
  media: string;
  /** Rendered as the date badge. Null renders a "dates TBC" badge instead. */
  date: { day: string; month: string } | null;
  /** Shown under the title when the date needs a caveat. */
  dateNote?: string;
  kind: "event" | "stories";
  sourced: boolean;
  todo?: string;
};

export const EVENTS: EventCard[] = [
  {
    slug: "kittur-utsava",
    title: "Kittur Utsava",
    summary:
      "The district's commemoration of Rani Chennamma, centred on Kittur and Bailhongal.",
    href: "/events/kittur-utsava",
    media: "kittur-utsava",
    // The department's event calendar lists 22–24 October 2026. Its own
    // event page says "around 23 to 25 October" and adds that the exact
    // schedule is announced locally each year. We show the calendar date
    // and flag the disagreement rather than resolving it ourselves.
    date: { day: "22–24", month: "Oct" },
    dateNote: "Listed by the department for 22–24 October 2026; their event page says “around 23 to 25 October”",
    kind: "event",
    sourced: true,
    todo:
      "The department's calendar and its Kittur Utsava page give different dates. Confirm which is right for 2026, and the daily programme.",
  },
  {
    slug: "kannada-rajyotsava",
    title: "Kannada Rajyotsava",
    summary:
      "Karnataka's formation day, marked across the district — and at Rani Chennamma's samadhi.",
    href: "/events/kannada-rajyotsava",
    media: "rajyotsava",
    date: { day: "01", month: "Nov" },
    dateNote: "Statewide date — district programme to be confirmed",
    kind: "event",
    sourced: true,
  },
  {
    slug: "travel-stories",
    title: "Travel Stories",
    summary: "Real people, real journeys through the district.",
    href: "/stories",
    media: "mudalkavi",
    date: null,
    kind: "stories",
    sourced: false,
    todo: "Editorial slot — no stories written yet.",
  },
];

export const EVENTS_INTRO = {
  eyebrow: "Events & Stories",
  title: "What's happening",
  titleItalic: "in Belagavi",
  body:
    "Festivals, commemorations and the district's own writing — from the heart of Belagavi.",
  cta: { label: "View all events", href: "/events" },
};
