/**
 * Turns the raw Overpass dumps in /tmp/osm into the file the site ships.
 *
 *   node scripts/fetch-osm.mjs && node scripts/build-osm-data.mjs
 *
 * Deliberately NOT carried across:
 *
 * - opening hours. Measured coverage across the district was 13 points out
 *   of 1,371, under 1%. Showing a time for one place in a hundred is worse
 *   than showing none, and a wrong closing time for a named business on a
 *   government site is the kind of wrong that wastes somebody's evening.
 * - phone numbers and websites. Same staleness, higher cost of being wrong.
 *
 * Kept: name, kind, position. Those stay true, and the map corrects them
 * on the spot if they do not.
 *
 * This file is imported SERVER-SIDE ONLY (app/api/ask). It is ~100 KB and
 * the site is built for slow connections, so it must never reach a phone.
 */
import { readFile, writeFile } from "node:fs/promises";

/**
 * OSM tag -> what a visitor would call it.
 *
 * `hospital` is merged into "hospital or clinic" on purpose: 563 of these
 * turned up in one district, which is not credible. Small clinics are
 * routinely tagged hospital in India, and claiming 563 hospitals would be
 * repeating a tagging habit as a fact.
 */
const KIND = {
  bus_station: "bus stand", bus_stop: "bus stop", station: "railway station",
  halt: "railway halt", taxi: "taxi and auto stand", aerodrome: "airport",
  atm: "ATM", bank: "bank", fuel: "petrol pump", pharmacy: "pharmacy",
  hospital: "hospital or clinic", clinic: "hospital or clinic",
  police: "police station", post_office: "post office",
  toilets: "public toilet", drinking_water: "drinking water",
  information: "tourist information", shelter: "shelter",
  hotel: "hotel", guest_house: "guest house", hostel: "hostel",
  motel: "motel", apartment: "serviced apartment",
  restaurant: "restaurant", cafe: "cafe", fast_food: "street food",
  ice_cream: "ice cream", bakery: "bakery", confectionery: "sweet shop",
  sweets: "sweet shop", pastry: "bakery", dairy: "dairy",
  place_of_worship: "place of worship",
};

/** Chains say nothing about Belagavi. */
const CHAINS = /\b(mcdonald|domino|pizza hut|kfc|subway|starbucks|burger king|cafe coffee day|baskin)/i;

const GROUPS = ["transport", "essentials", "comfort", "stay", "food", "worship"];
const out = [];
const seen = new Set();

for (const group of GROUPS) {
  let raw;
  try {
    raw = JSON.parse(await readFile(`/tmp/osm/${group}.json`, "utf8"));
  } catch {
    process.stderr.write(`  ${group}: no dump, skipped\n`);
    continue;
  }

  let kept = 0;
  for (const el of raw) {
    const t = el.tags ?? {};
    const key = `${el.type}/${el.id}`;
    if (seen.has(key)) continue;

    const tag =
      t.amenity ?? t.railway ?? t.highway ?? t.aeroway ?? t.tourism ?? t.shop;
    const kind = KIND[tag];
    if (!kind) continue;

    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (typeof lat !== "number" || typeof lon !== "number") continue;

    const name = (t.name ?? "").trim();
    if (CHAINS.test(name)) continue;

    /**
     * An unnamed ATM or toilet is still worth pointing at — "an ATM, 300 m
     * north" is a usable answer. An unnamed hotel or restaurant is not: the
     * visitor cannot ask for it or recognise it.
     */
    const usefulUnnamed = new Set([
      "ATM", "petrol pump", "public toilet", "drinking water",
      "taxi and auto stand", "bus stop", "shelter",
    ]);
    if (!name && !usefulUnnamed.has(kind)) continue;

    seen.add(key);
    kept++;
    out.push({
      i: key.replace("/", "").replace(/^(n|w|r)[a-z]*/, "$1"),
      n: name || null,
      k: kind,
      kn: t["name:kn"] ?? null,
      a: t["addr:suburb"] ?? t["addr:neighbourhood"] ?? null,
      t: t["addr:city"] ?? t["addr:town"] ?? t["addr:village"] ?? null,
      y: Number(lat.toFixed(5)),
      x: Number(lon.toFixed(5)),
    });
  }
  process.stderr.write(`  ${group}: ${kept} kept of ${raw.length}\n`);
}

out.sort((a, b) => (a.n ?? "").localeCompare(b.n ?? "") || a.i.localeCompare(b.i));

await writeFile(
  "content/osm-nearby.json",
  JSON.stringify({
    // ODbL requires attribution wherever this is shown. The footer carries
    // it; this records the obligation next to the data.
    source: "OpenStreetMap contributors",
    licence: "ODbL 1.0",
    licenceUrl: "https://www.openstreetmap.org/copyright",
    note: "Community-mapped, not checked by the Department of Tourism and not an endorsement.",
    fetched: new Date().toISOString().slice(0, 10),
    places: out,
  }) + "\n",
);

const by = {};
for (const p of out) by[p.k] = (by[p.k] ?? 0) + 1;
const size = (await readFile("content/osm-nearby.json")).length;
console.log(`\n  ${out.length} points -> content/osm-nearby.json (${(size / 1024).toFixed(0)} KB)`);
for (const [k, v] of Object.entries(by).sort((a, b) => b[1] - a[1])) {
  console.log(`    ${k.padEnd(20)} ${v}`);
}
