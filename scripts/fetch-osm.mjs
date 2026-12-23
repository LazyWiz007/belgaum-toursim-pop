/**
 * Pulls everything a visitor to Belagavi might need to find, from OSM.
 *
 *   node scripts/fetch-osm.mjs            # all groups
 *   node scripts/fetch-osm.mjs transport  # one group
 *
 * Why OSM: it is free, needs no key, and bills nothing per request. The
 * assistant must cost nothing to run, which rules out Google Places.
 *
 * Why these categories and not restaurant rankings: OSM is volunteer
 * infrastructure mapping. Where a bus stand or an ATM is, is a fact, and
 * volunteers get facts right. Which sweet shop is best is an opinion, and
 * no free database holds it. We ship what the data can actually support.
 *
 * Runs by hand, not per request. Output is checked in, so a visitor's
 * question costs zero API calls.
 */
import { writeFile, readFile, mkdir } from "node:fs/promises";

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.osm.jp/api/interpreter",
];

const SOUTH = 15.3, NORTH = 16.95, WEST = 74.0, EAST = 75.15;
const ROWS = 5, COLS = 4;

/** Each group is one Overpass filter line, run over every tile. */
const GROUPS = {
  transport: `
    nwr(BBOX)["amenity"="bus_station"];
    nwr(BBOX)["highway"="bus_stop"]["name"];
    nwr(BBOX)["railway"="station"];
    nwr(BBOX)["railway"="halt"]["name"];
    nwr(BBOX)["amenity"="taxi"];
    nwr(BBOX)["aeroway"="aerodrome"]["name"];`,
  essentials: `
    nwr(BBOX)["amenity"="atm"];
    nwr(BBOX)["amenity"="bank"]["name"];
    nwr(BBOX)["amenity"="fuel"];
    nwr(BBOX)["amenity"="pharmacy"];
    nwr(BBOX)["amenity"="hospital"]["name"];
    nwr(BBOX)["amenity"="clinic"]["name"];
    nwr(BBOX)["amenity"="police"];
    nwr(BBOX)["amenity"="post_office"];`,
  comfort: `
    nwr(BBOX)["amenity"="toilets"];
    nwr(BBOX)["amenity"="drinking_water"];
    nwr(BBOX)["tourism"="information"];
    nwr(BBOX)["amenity"="shelter"];`,
  stay: `
    nwr(BBOX)["tourism"~"^(hotel|guest_house|hostel|motel|apartment)$"]["name"];`,
  food: `
    nwr(BBOX)["amenity"~"^(restaurant|cafe|fast_food|ice_cream)$"]["name"];
    nwr(BBOX)["shop"~"^(bakery|confectionery|pastry|sweets|dairy)$"]["name"];`,
  worship: `
    nwr(BBOX)["amenity"="place_of_worship"]["name"];`,
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function tile(filters, s, n, w, e) {
  const bbox = `${s.toFixed(4)},${w.toFixed(4)},${n.toFixed(4)},${e.toFixed(4)}`;
  const q = `[out:json][timeout:120];\n(${filters.replaceAll("BBOX", bbox)}\n);\nout center tags;`;
  for (const ep of ENDPOINTS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await fetch(ep, {
          method: "POST",
          headers: {
            "content-type": "application/x-www-form-urlencoded",
            "user-agent": "belagavi-tourism-data/1.0",
          },
          body: new URLSearchParams({ data: q }),
          signal: AbortSignal.timeout(150_000),
        });
        const text = await res.text();
        // A sick mirror answers 200 with an HTML error page, so the body
        // decides success here, never res.ok.
        if (res.ok && text.trimStart().startsWith("{")) return JSON.parse(text).elements ?? [];
      } catch {
        /* fall through to the next attempt */
      }
      await sleep(12_000 * attempt);
    }
  }
  return null;
}

const only = process.argv[2];
await mkdir("/tmp/osm", { recursive: true });

for (const [group, filters] of Object.entries(GROUPS)) {
  if (only && only !== group) continue;
  const out = `/tmp/osm/${group}.json`;

  // Resume: a run that died halfway should not refetch what it already has.
  let seen = new Map();
  try {
    for (const el of JSON.parse(await readFile(out, "utf8"))) seen.set(`${el.type}/${el.id}`, el);
    process.stderr.write(`${group}: resuming with ${seen.size}\n`);
  } catch { /* first run */ }

  let done = 0, failed = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const els = await tile(
        filters,
        SOUTH + ((NORTH - SOUTH) * r) / ROWS, SOUTH + ((NORTH - SOUTH) * (r + 1)) / ROWS,
        WEST + ((EAST - WEST) * c) / COLS, WEST + ((EAST - WEST) * (c + 1)) / COLS,
      );
      done++;
      if (els === null) failed++;
      else for (const el of els) seen.set(`${el.type}/${el.id}`, el);
      // Written every tile: a killed run keeps everything it had.
      await writeFile(out, JSON.stringify([...seen.values()]));
      process.stderr.write(`${group}: tile ${done}/${ROWS * COLS}, ${seen.size} found, ${failed} tiles failed\n`);
      await sleep(3_000);
    }
  }
  process.stderr.write(`${group}: DONE ${seen.size} (${failed} tiles failed)\n`);
}
