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

/**
 * `title` is the department's own name for the event, so it stays here with the
 * other data. Everything written by us — the summary, the date caveat, the
 * outstanding question — is `events.cards.<slug>.*` in `messages/en.json`.
 *
 * `dateNote` and `todo` are optional and only some events have them, so the
 * card names its own message key rather than the component guessing one. That
 * is what makes it type-safe: the field's type IS the set of keys that exist,
 * so referring to a caveat that was never written does not compile.
 */
/** The slugs are a closed set: they key into `events.cards.*`, so a typo is
 *  a compile error rather than a blank card. */
export type EventSlug = "kittur-utsava" | "kannada-rajyotsava" | "travel-stories";

export type EventCard = {
  slug: EventSlug;
  title: string;
  href: string;
  media: string;
  /** Rendered as the date badge. Null renders a "dates TBC" badge instead. */
  date: { day: string; month: string } | null;
  /** Shown under the title when the date needs a caveat. */
  dateNote?: "cards.kittur-utsava.dateNote" | "cards.kannada-rajyotsava.dateNote";
  /** The outstanding question, for the To-be-confirmed block. */
  todo?: "cards.kittur-utsava.todo" | "cards.travel-stories.todo";
  kind: "event" | "stories";
  sourced: boolean;
};

export const EVENTS: EventCard[] = [
  {
    slug: "kittur-utsava",
    title: "Kittur Utsava",
    href: "/events/kittur-utsava",
    media: "kittur-utsava",
    // The department's event calendar lists 22–24 October 2026. Its own
    // event page says "around 23 to 25 October" and adds that the exact
    // schedule is announced locally each year. We show the calendar date
    // and flag the disagreement rather than resolving it ourselves.
    date: { day: "22–24", month: "Oct" },
    dateNote: "cards.kittur-utsava.dateNote",
    todo: "cards.kittur-utsava.todo",
    kind: "event",
    sourced: true,
  },
  {
    slug: "kannada-rajyotsava",
    title: "Kannada Rajyotsava",
    href: "/events/kannada-rajyotsava",
    media: "rajyotsava",
    date: { day: "01", month: "Nov" },
    dateNote: "cards.kannada-rajyotsava.dateNote",
    kind: "event",
    sourced: true,
  },
  {
    slug: "travel-stories",
    title: "Travel Stories",
    href: "/stories",
    media: "mudalkavi",
    date: null,
    todo: "cards.travel-stories.todo",
    kind: "stories",
    sourced: false,
  },
];

/** Copy is `events.intro.*`; this is just where the button goes. */
export const EVENTS_INTRO = { href: "/events" };
