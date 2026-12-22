import MiniSearch from "minisearch";
import {
  DESTINATIONS,
  CATEGORIES,
  taluks,
  type Category,
  type Destination,
} from "@/content/destinations";
import { ALIASES, TALUK_ALIASES } from "@/lib/search-index";

/**
 * Working out what a question is ABOUT, with no model and no network.
 *
 * Everything here runs in the visitor's browser against data that already
 * ships with the page. There is no API key, no request, and no per-answer
 * cost — which is the whole point of it.
 *
 * It shares the district's alias table with site search — Belgaum for
 * Belagavi, Savadatti for Saundatti, Yellur for Rajahamsagad — which is
 * most of the difficulty in recognising a place name a visitor has typed.
 * The tables are imported rather than the index itself, because
 * `buildSearchIndex()` is built with next-intl's `getTranslations`, which
 * is server-only, and this runs in the browser. One table either way: a
 * spelling fixed for search is fixed here too.
 */

const mini = new MiniSearch<{ id: string; title: string; alt: string }>({
  fields: ["title", "alt"],
  storeFields: ["title", "id"],
  searchOptions: { prefix: true, fuzzy: 0.2, boost: { title: 4, alt: 3 } },
});
mini.addAll(
  DESTINATIONS.map((d) => ({
    id: `place:${d.slug}`,
    title: d.name,
    alt: ALIASES[d.slug] ?? "",
  })),
);

const bySlug = new Map(DESTINATIONS.map((d) => [d.slug, d]));

/** Words that are never a place name, however well they score. */
const STOP = new Set([
  "i", "we", "me", "my", "you", "a", "an", "the", "is", "are", "am", "do",
  "can", "will", "should", "where", "what", "which", "who", "how", "when",
  "go", "see", "visit", "near", "nearby", "close", "around", "from", "in",
  "at", "to", "for", "of", "and", "or", "with", "have", "has", "had", "get",
  "there", "here", "place", "places", "trip", "day", "days", "hour", "hours",
  "time", "plan", "planning", "want", "like", "best", "good", "top", "some",
  "any", "all", "show", "tell", "give", "help", "please", "thanks", "hi",
  "hello", "belagavi", "belgaum", "district", "karnataka", "taluk", "tourist",
]);

/**
 * A place named in the question.
 *
 * Deliberately strict. A loose match here is the worst failure this engine
 * can have: answering confidently about the wrong village sends somebody on
 * a long drive. So a hit must either be an exact name, or score well above
 * the next candidate — a narrow lead means two places look equally likely
 * and we should not pick one.
 */
export function findPlace(text: string): Destination | null {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w))
    .join(" ")
    .trim();
  if (cleaned.length < 3) return null;

  const hits = mini.search(cleaned) as unknown as {
    id: string;
    title: string;
    score: number;
  }[];
  const top = hits[0];
  if (!top) return null;

  const runnerUp = hits[1]?.score ?? 0;
  const decisive = top.score >= 12 && (runnerUp === 0 || top.score >= runnerUp * 1.8);
  if (!decisive) return null;

  return bySlug.get(top.id.replace("place:", "")) ?? null;
}

/** A taluk named in the question, by its own name or a common spelling. */
export function findTaluk(text: string): string | null {
  const t = text.toLowerCase();
  for (const { taluk } of taluks()) {
    if (t.includes(taluk.toLowerCase())) return taluk;
  }
  // The alias table again, for Savadatti/Saundatti and friends.
  for (const [name, alts] of Object.entries(TALUK_ALIASES)) {
    if (alts.split(/\s+/).some((a) => a.length > 3 && t.includes(a))) return name;
  }
  return null;
}

/** A category named in the question — "temples", "waterfalls", "food". */
export function findCategory(text: string): Category | null {
  const t = text.toLowerCase();
  const WORDS: Record<Category, string[]> = {
    nature: ["nature", "waterfall", "waterfalls", "falls", "lake", "dam", "hill", "hills", "forest", "ghats", "trek", "trekking", "wildlife"],
    historic: ["historic", "history", "fort", "forts", "palace", "monument", "monuments", "heritage", "ruins", "museum"],
    temples: ["temple", "temples", "religious", "basadi", "basadis", "darga", "dargah", "math", "mutt", "church", "mosque", "pilgrimage", "jain"],
    food: ["food", "eat", "eating", "cuisine", "dish", "dishes", "sweet", "sweets", "kunda", "snack", "restaurant"],
  };
  for (const c of CATEGORIES) {
    if (WORDS[c.id].some((w) => new RegExp(`\\b${w}\\b`).test(t))) return c.id;
  }
  return null;
}

/**
 * A time budget in minutes.
 *
 * Returns `days` separately, because a two-day trip is not a 960-minute
 * one — it is two separate days with a night in between, and the route
 * should be planned that way.
 */
export function findBudget(text: string): { minutes: number; days: number } | null {
  const t = text.toLowerCase();

  if (/\bweekend\b/.test(t)) return { minutes: 2 * DAY_MINUTES, days: 2 };
  if (/\bhalf[-\s]?day\b/.test(t)) return { minutes: 240, days: 1 };
  if (/\bfull day\b|\bwhole day\b|\ba day\b|\bone day\b|\b1 day\b/.test(t)) {
    return { minutes: DAY_MINUTES, days: 1 };
  }

  const days = t.match(/(\d+|two|three|four|five)\s*(?:-|\s)?days?\b/);
  if (days) {
    const n = NUMBER_WORDS[days[1]] ?? parseInt(days[1], 10);
    if (n >= 1 && n <= 7) return { minutes: n * DAY_MINUTES, days: n };
  }

  const hours = t.match(/(\d+|two|three|four|five|six|seven|eight)\s*(?:-|\s)?(?:hours?|hrs?)\b/);
  if (hours) {
    const n = NUMBER_WORDS[hours[1]] ?? parseInt(hours[1], 10);
    if (n >= 1 && n <= 16) return { minutes: n * 60, days: 1 };
  }
  return null;
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
};

/**
 * Usable hours in a day out.
 *
 * Eight, not twenty-four: a visitor leaves after breakfast and wants to be
 * back by evening. Planning to the clock rather than to the day is how an
 * itinerary ends up with five stops nobody can actually make.
 */
export const DAY_MINUTES = 8 * 60;
