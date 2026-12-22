import {
  DESTINATIONS,
  CATEGORIES,
  byTaluk,
  taluks,
  type Category,
} from "@/content/destinations";
import {
  DISTRICT_CENTRE,
  nearest,
  mapsDirections,
  TRAVEL_ASSUMPTIONS,
  type LatLng,
} from "@/lib/geo";
import { visitorRank } from "@/lib/relations";
import { compactVisitors } from "@/lib/format";
import { findPlace, findTaluk, findCategory, findBudget, DAY_MINUTES } from "./resolve";
import { planTrip, humanMinutes, type Day } from "./plan";

/**
 * Ask Belagavi, answering from the site's own data.
 *
 * ── WHY THERE IS NO MODEL HERE ──────────────────────────────────────────
 *
 * This replaced a Claude-backed assistant. The site earns nothing, and a
 * per-question API bill on a government tourism page is a bill that grows
 * with success — the better the site does, the more it costs to keep the
 * assistant on. This version costs nothing per answer, because it is
 * arithmetic over data the page already ships.
 *
 * It also runs ENTIRELY IN THE BROWSER. There is no route to call, so no
 * serverless invocation, no CDN request per question, and nothing to rate
 * limit: a visitor hammering it spends their own CPU and nobody's money.
 *
 * ── WHAT IS LOST, HONESTLY ──────────────────────────────────────────────
 *
 * Fluency. It recognises a set of intents and composes an answer for each
 * one; it does not converse, it will not follow a joke, and a question
 * shaped in a way it does not know falls through to search results. That is
 * the trade, and the fallback is written to be useful rather than apologetic.
 *
 * What is gained is worth saying too: it cannot invent a place, a distance
 * or an opening time, because it has nothing to invent from. Every number
 * below is computed from a coordinate or read from the department's list.
 */

/** Markdown the panel's `RichText` renders: `- ` lists, `**bold**`, links. */
export type Answer = string;

export function answer(question: string, at: LatLng | null): Answer {
  const q = question.trim();
  if (!q) return greeting();

  const t = q.toLowerCase();

  if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(t)) return greeting();
  if (/\b(what can you|who are you|help me|how do you work|what do you know)\b/.test(t)) {
    return capabilities();
  }

  const budget = findBudget(t);
  const wantsPlan = budget !== null || /\b(plan|itinerar|route|trip|where (should|can) (i|we) go)\b/.test(t);

  const place = findPlace(q);
  const taluk = findTaluk(t);
  const category = findCategory(t);

  // "near me", "I'm at X", "closest to Y" — proximity beats everything else,
  // because it is the one question a static page genuinely cannot answer.
  const wantsNear = /\b(near|nearest|closest|close to|around|around me|nearby|from here|i am (in|at)|i'm (in|at))\b/.test(t);

  if (wantsPlan) return itinerary(budget, at, place, category);
  if (wantsNear) return proximity(q, at, place);
  if (place) return aboutPlace(place);
  if (taluk) return aboutTaluk(taluk);
  if (category) return aboutCategory(category);
  if (/\b(food|eat|cuisine|kunda|sweet)\b/.test(t)) return aboutCategory("food");

  return fallback(q);
}

// ── Answers ──────────────────────────────────────────────────────────────

function greeting(): Answer {
  return [
    "I can help you plan a trip around Belagavi district from the Department of Tourism's own list.",
    "",
    "Try one of these:",
    "- **I have two days** — and I'll build a route",
    "- **What's near me** — I'll use your location if you allow it",
    "- **Tell me about Kittur Fort** — or any place in the district",
    "- **Temples in Gokak** — by category or by taluk",
  ].join("\n");
}

function capabilities(): Answer {
  return [
    "I answer from the Department of Tourism's list for Belagavi district — every place on this site, with the taluk it is in and the visitors it recorded in 2024.",
    "",
    "**What I can do**",
    "- Plan a route for a time budget — a few hours, a day, a weekend",
    "- Find what is nearest to you, or to a place you name",
    "- Tell you what a place is, which taluk it is in and how busy it was",
    "- List places by category or by taluk",
    "",
    "**What I cannot do**",
    "- Opening hours, entry fees and timings. The department's list does not record them, so neither do I — rather than guess at them.",
    "- Hotels and restaurants. There is no vetted list here to draw on.",
    "",
    "Distances are straight-line, multiplied by " +
      `${TRAVEL_ASSUMPTIONS.ROAD_FACTOR} for road, at ${TRAVEL_ASSUMPTIONS.AVERAGE_SPEED_KMH} km/h. Estimates, not measurements.`,
  ].join("\n");
}

function itinerary(
  budget: { minutes: number; days: number } | null,
  at: LatLng | null,
  anchorPlace: ReturnType<typeof findPlace>,
  category: Category | null,
): Answer {
  const days = budget?.days ?? 1;
  const perDay = budget ? Math.min(budget.minutes / days, DAY_MINUTES) : DAY_MINUTES;

  const from: LatLng =
    at ?? (anchorPlace?.coords && anchorPlace.coordsConfidence !== "taluk-only"
      ? anchorPlace.coords
      : DISTRICT_CENTRE);
  const fromLabel = at
    ? "your location"
    : anchorPlace?.coords
      ? anchorPlace.name
      : "Belagavi";

  const plan = planTrip({ from, days, minutesPerDay: perDay, category });
  if (!plan.length) return noRoute();

  const head =
    days > 1
      ? `${days} days from ${fromLabel}, out and back each day.`
      : `About ${humanMinutes(perDay)} from ${fromLabel}, out and back.`;

  const out: string[] = [head, ""];

  plan.forEach((day, i) => {
    if (plan.length > 1) out.push(`**Day ${i + 1}**`);
    out.push(...dayLines(day));
    out.push("");
  });

  out.push(
    `Travel times are estimates — straight-line distance multiplied by ${TRAVEL_ASSUMPTIONS.ROAD_FACTOR} for road, at ${TRAVEL_ASSUMPTIONS.AVERAGE_SPEED_KMH} km/h — and time at each place is my own assumption, not the department's. The list records no opening hours, so check before you set out.`,
  );
  return out.join("\n");
}

function dayLines(day: Day): string[] {
  const lines = day.stops.map((s) => {
    const d = s.destination;
    const where = d.taluk ? `${d.taluk} taluk` : "Belagavi District";
    /**
     * The department's own one-liner goes in too.
     *
     * Not decoration: without it the facts block is names and numbers, and
     * a model handed names and numbers can only hand them back. The first
     * version of this read exactly like the template it was built from,
     * because there was nothing in it to write ABOUT. The summary is what
     * lets the reply say why a place is worth the drive — still without
     * inventing anything, because the words are the department's.
     */
    const what = firstSentence(d.summary);
    return (
      `- **${d.name}**, ${where} — ${Math.round(s.roadKm)} km, about ${s.driveMinutes} minutes' drive, allow ${s.dwellMinutes} minutes there.` +
      (what ? ` ${what}` : "") +
      ` [Open in Maps](${mapsDirections(d.coords)})`
    );
  });
  lines.push(
    `- Back where you started: about ${day.returnMinutes} minutes. **${humanMinutes(day.totalMinutes)}** in all.`,
  );
  return lines;
}

function proximity(question: string, at: LatLng | null, place: ReturnType<typeof findPlace>): Answer {
  const anchor: LatLng | null =
    at ?? (place?.coords && place.coordsConfidence !== "taluk-only" ? place.coords : null);

  if (!anchor) {
    const named = question.replace(/.*\b(?:near|close to|around|i am in|i'm in|i am at|i'm at)\b/i, "").trim();
    return [
      named
        ? `I don't hold a point for ${named.replace(/[?.!]$/, "")} — I only know the places on the department's list, not every locality.`
        : "I need a starting point to measure from.",
      "",
      "Two ways forward:",
      "- Press **Use my location** below and I'll list what is closest to you.",
      "- Or name a place from the list — *what's near Kittur Fort* — and I'll work from there.",
    ].join("\n");
  }

  const near = nearest(anchor, { limit: 5, maxKm: 60 });
  if (!near.length) return noRoute();

  const head = at
    ? "Closest to you, by road:"
    : `Closest to **${place?.name}**, by road:`;

  return [
    head,
    "",
    ...near
      .filter((n) => n.destination.slug !== place?.slug)
      .map(
        (n) =>
          `- **${n.destination.name}**${n.destination.taluk ? `, ${n.destination.taluk} taluk` : ""} — about ${Math.round(n.roadKm)} km, ${n.driveMinutes} minutes. [Open in Maps](${n.mapsUrl})`,
      ),
    "",
    `Estimates, from straight-line distance. ${DESTINATIONS.length - COORD_COUNT} of the places on this site have no confirmed point yet and are left out of this list rather than placed approximately.`,
  ].join("\n");
}

function aboutPlace(d: NonNullable<ReturnType<typeof findPlace>>): Answer {
  const rank = visitorRank(d);
  const out: string[] = [];

  out.push(`**${d.name}**${d.taluk ? ` — ${d.taluk} taluk` : ""}`);
  out.push("");
  out.push(d.history?.trim() || d.summary);

  const facts: string[] = [];
  if (d.officialCategory) facts.push(`The department lists it as ${d.officialCategory}.`);
  if (d.annualVisitors !== null) {
    facts.push(
      `${compactVisitors(d.annualVisitors)} visitors recorded in 2024${rank ? `, the ${ordinal(rank.rank)} busiest of the ${rank.of} places with a figure` : ""}.`,
    );
  }
  if (facts.length) {
    out.push("");
    out.push(facts.join(" "));
  }

  if (d.coords && d.coordsConfidence !== "taluk-only") {
    out.push("");
    out.push(`[Open in Maps](${mapsDirections(d.coords)}) · [Read the full page](/explore/${d.slug})`);
  } else {
    out.push("");
    out.push(
      `I have no confirmed point for it, so I can't give you a reliable distance. [Read the full page](/explore/${d.slug})`,
    );
  }

  if (!d.sourced) {
    out.push("");
    out.push(
      "This one is not in the department's 2024 list, so there is nothing behind it beyond the description above — no dates, no timings.",
    );
  }
  return out.join("\n");
}

function aboutTaluk(taluk: string): Answer {
  const places = byTaluk(taluk);
  const top = [...places]
    .sort((a, b) => (b.annualVisitors ?? 0) - (a.annualVisitors ?? 0))
    .slice(0, 5);
  return [
    `**${taluk} taluk** — ${places.length} ${places.length === 1 ? "place" : "places"} on the department's list.`,
    "",
    "The busiest:",
    ...top.map(
      (d) =>
        `- **${d.name}**${d.annualVisitors !== null ? ` — ${compactVisitors(d.annualVisitors)} visitors in 2024` : ""}`,
    ),
    "",
    `[See all of ${taluk} taluk](/explore/taluk/${taluk.toLowerCase().replace(/\s+/g, "-")})`,
  ].join("\n");
}

function aboutCategory(id: string): Answer {
  const cat = CATEGORIES.find((c) => c.id === id);
  if (!cat) return fallback(id);
  const places = DESTINATIONS.filter((d) => d.category === id);
  const top = [...places]
    .sort((a, b) => (b.annualVisitors ?? 0) - (a.annualVisitors ?? 0))
    .slice(0, 6);
  return [
    `**${cat.label}** — ${places.length} places across the district.`,
    "",
    "The busiest:",
    ...top.map(
      (d) =>
        `- **${d.name}**${d.taluk ? `, ${d.taluk} taluk` : ""}${d.annualVisitors !== null ? ` — ${compactVisitors(d.annualVisitors)} visitors in 2024` : ""}`,
    ),
    "",
    `[Browse them all](/explore?category=${id})`,
  ].join("\n");
}

/** First sentence only — the facts block should stay scannable. */
function firstSentence(text: string | null): string {
  if (!text) return "";
  const t = text.trim();
  const stop = t.search(/[.!?](\s|$)/);
  const one = stop > 0 ? t.slice(0, stop + 1) : t;
  return one.length > 180 ? "" : one;
}

function noRoute(): Answer {
  return [
    "I couldn't build a route from that.",
    "",
    "Try giving me a time budget — *I have one day* — or a starting point, and I'll work from the places I hold a confirmed location for.",
  ].join("\n");
}

/**
 * The fallback.
 *
 * It searches rather than apologising. A visitor who asked something this
 * engine does not recognise is still usually asking about a place, and
 * three real results beat "I didn't understand that".
 */
function fallback(q: string): Answer {
  const place = findPlaceLoose(q);
  if (place.length) {
    return [
      "I'm not sure what you're asking, but these look closest:",
      "",
      ...place.map((d) => `- **${d.name}**${d.taluk ? `, ${d.taluk} taluk` : ""} — [read the page](/explore/${d.slug})`),
      "",
      "You can also ask me to *plan two days*, or *what's near me*.",
    ].join("\n");
  }
  return [
    "I don't have anything for that.",
    "",
    "I work from the Department of Tourism's list for Belagavi district, so I can help with:",
    "- A route for a time budget — *plan one day*",
    "- What is closest to you — *what's near me*",
    "- A place, a taluk or a category — *Kittur Fort*, *Gokak*, *waterfalls*",
  ].join("\n");
}

/** A looser search, used only by the fallback where a wrong guess is cheap. */
function findPlaceLoose(q: string) {
  const words = q.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 3);
  if (!words.length) return [];
  return DESTINATIONS.filter((d) =>
    words.some((w) => d.name.toLowerCase().includes(w) || (d.taluk ?? "").toLowerCase().includes(w)),
  ).slice(0, 3);
}

const COORD_COUNT = DESTINATIONS.filter(
  (d) => d.coords && d.coordsConfidence !== "taluk-only",
).length;

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

/** Unused today, but the taluk list is what a "which taluks" question wants. */
export const TALUK_NAMES = taluks().map((t) => t.taluk);
