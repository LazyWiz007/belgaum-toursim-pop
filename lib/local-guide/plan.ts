import type { Category, Destination } from "@/content/destinations";
import { DESTINATIONS } from "@/content/destinations";
import {
  DISTRICT_CENTRE,
  estimateDriveMinutes,
  estimateRoadKm,
  haversineKm,
  type LatLng,
} from "@/lib/geo";
import { DAY_MINUTES } from "./resolve";

/**
 * Building a day out, arithmetically.
 *
 * ── HOW LONG PEOPLE STAY SOMEWHERE IS AN ESTIMATE ───────────────────────
 *
 * The department's list records no opening hours and no visit durations, so
 * these are assumptions, exactly like `TRAVEL_ASSUMPTIONS` in `lib/geo.ts`,
 * and every answer that uses them says so. They are not presented as the
 * department's figures, because they are not.
 *
 * They differ by category for an obvious reason: a waterfall usually means
 * a walk in and back, a roadside temple can be twenty minutes.
 */
const DWELL_MINUTES: Record<Category, number> = {
  nature: 70,
  historic: 50,
  temples: 35,
  food: 45,
};

export type Stop = {
  destination: Destination & { coords: LatLng };
  /** Drive from the previous stop, or from the start for the first. */
  driveMinutes: number;
  roadKm: number;
  dwellMinutes: number;
};

export type Day = {
  stops: Stop[];
  /** Driving plus time at each place plus the drive home. */
  totalMinutes: number;
  returnMinutes: number;
};

type Candidate = Destination & { coords: LatLng };

function routable(exclude: Set<string>, category: Category | null): Candidate[] {
  return DESTINATIONS.filter(
    (d): d is Candidate =>
      d.coords !== null &&
      // `taluk-only` means the geocoder fell back to the taluk town, so the
      // point is not the place. Routing on those sends people to the wrong
      // village with a confident-looking time attached.
      d.coordsConfidence !== "taluk-only" &&
      !exclude.has(d.slug) &&
      (category === null || d.category === category),
  );
}

/**
 * How much a place is worth the detour.
 *
 * Visitor count is the only comparative signal the department's list
 * actually contains, so it is what ranks candidates. Places with no
 * recorded figure are not treated as unvisited — they are unmeasured — so
 * they sit mid-table rather than last.
 */
function pull(d: Candidate): number {
  return d.annualVisitors ?? 25_000;
}

/**
 * At most this much of a day may be spent driving.
 *
 * Without a cap the planner produced a day with 355 minutes of driving
 * around 105 minutes of sightseeing, because a distant place with a big
 * visitor count still scored well. A day out is not a car journey with
 * interruptions.
 *
 * 0.6 rather than something tighter because of the speed this site assumes.
 * `TRAVEL_ASSUMPTIONS` uses 35 km/h door to door, which is fair for a rural
 * hop and pessimistic for a highway run: it models Belagavi to Chinchali,
 * 68 km, as 115 minutes. At a 0.55 share every one of the district's eight
 * most-visited places fell outside a full day and the planner offered only
 * minor temples near the city — technically consistent, useless in practice.
 * Raising the share here fixes that without changing the distance shown
 * everywhere else on the site.
 */
const DRIVE_SHARE = 0.6;

/** How far off the anchor a second or third stop may sit. */
const CLUSTER_KM = 22;

/**
 * One day, planned the way a person plans one: pick where you are going,
 * then see what else is near it.
 *
 * The first version was a pure greedy walk scored on visitors-per-minute,
 * and it wandered — Chinchali, then 24 km on to Koligudda, then 41 km to
 * Mugalakhod, then 130 minutes home. Each hop looked locally reasonable and
 * the day as a whole was absurd.
 *
 * So: choose an ANCHOR first — the most-visited place whose round trip fits
 * inside the driving budget — and then fill the day only from places close
 * to that anchor. The route stops being a tour of the district and becomes
 * a trip to one part of it, which is what the visitor asked for.
 */
function planDay(
  from: LatLng,
  budgetMinutes: number,
  exclude: Set<string>,
  category: Category | null,
): Day {
  const pool = routable(exclude, category);
  const driveBudget = budgetMinutes * DRIVE_SHARE;

  // The anchor must be reachable AND leave room to come back, with enough
  // of the driving budget spare to reach a second stop near it.
  const anchor = pool
    .filter((d) => 2 * estimateDriveMinutes(haversineKm(from, d.coords)) <= driveBudget * 0.9)
    .sort((a, b) => pull(b) - pull(a))[0];

  if (!anchor) return { stops: [], totalMinutes: 0, returnMinutes: 0 };

  // Everything worth stopping at on this trip: the anchor, and its
  // neighbours. Sorted by pull so the day takes the best of them.
  const cluster = pool
    .filter(
      (d) => d.slug === anchor.slug || haversineKm(anchor.coords, d.coords) <= CLUSTER_KM,
    )
    .sort((a, b) => pull(b) - pull(a));

  /**
   * The anchor is the first stop, always.
   *
   * It defined the cluster, so it is the reason for the day — but an
   * earlier version only used it to choose the area and then filled the
   * day nearest-first, which spent the budget on its neighbours and never
   * arrived. A day built around Chinchali that does not include Chinchali
   * is not the day anyone asked for.
   */
  const anchorStraight = haversineKm(from, anchor.coords);
  const stops: Stop[] = [
    {
      destination: anchor,
      driveMinutes: estimateDriveMinutes(anchorStraight),
      roadKm: estimateRoadKm(anchorStraight),
      dwellMinutes: DWELL_MINUTES[anchor.category],
    },
  ];
  let at = anchor.coords;
  let spent = stops[0]!.driveMinutes + stops[0]!.dwellMinutes;
  let driven = stops[0]!.driveMinutes;
  const taken = new Set<string>([anchor.slug]);
  exclude.add(anchor.slug);

  for (;;) {
    const options = cluster
      .filter((d) => !taken.has(d.slug))
      .map((d) => {
        const straight = haversineKm(at, d.coords);
        const drive = estimateDriveMinutes(straight);
        const dwell = DWELL_MINUTES[d.category];
        const home = estimateDriveMinutes(haversineKm(d.coords, from));
        return { d, straight, drive, dwell, home };
      })
      .filter(
        (o) =>
          spent + o.drive + o.dwell + o.home <= budgetMinutes &&
          driven + o.drive + o.home <= driveBudget,
      )
      // Nearest first within the cluster, so the day does not criss-cross
      // the few kilometres it covers. Pull already decided the cluster.
      .sort((a, b) => a.drive - b.drive || pull(b.d) - pull(a.d));

    const next = options[0];
    if (!next) break;

    stops.push({
      destination: next.d,
      driveMinutes: next.drive,
      roadKm: estimateRoadKm(next.straight),
      dwellMinutes: next.dwell,
    });
    taken.add(next.d.slug);
    exclude.add(next.d.slug);
    spent += next.drive + next.dwell;
    driven += next.drive;
    at = next.d.coords;

    // Four is a full day. Past that each stop gets rushed, which is the
    // thing a visitor actually resents.
    if (stops.length >= 4) break;
  }

  const returnMinutes = stops.length ? estimateDriveMinutes(haversineKm(at, from)) : 0;
  return { stops, totalMinutes: spent + returnMinutes, returnMinutes };
}

/**
 * A trip of one or more days.
 *
 * Each day starts and ends at the same base, because that is what a visitor
 * staying in one place actually does. Days do not repeat a stop, so a
 * two-day plan fans out in different directions on its own — the greedy
 * score naturally moves on once the near things are used up.
 */
export function planTrip({
  from = DISTRICT_CENTRE,
  days = 1,
  minutesPerDay = DAY_MINUTES,
  category = null,
}: {
  from?: LatLng;
  days?: number;
  minutesPerDay?: number;
  category?: Category | null;
} = {}): Day[] {
  const used = new Set<string>();
  const out: Day[] = [];
  for (let i = 0; i < days; i++) {
    const day = planDay(from, minutesPerDay, used, category);
    if (!day.stops.length) break;
    out.push(day);
  }
  return out;
}

/** "3 h 20 m", "45 minutes" — for reading, not for arithmetic. */
export function humanMinutes(total: number): string {
  const m = Math.round(total / 5) * 5;
  if (m < 60) return `${m} minutes`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} hours ${rest} minutes` : `${h} hours`;
}
