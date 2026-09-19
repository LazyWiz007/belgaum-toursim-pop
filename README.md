# Belagavi District Tourism

Tourism site for **Belagavi district, Karnataka**, for the Karnataka Department
of Tourism. Next.js 15 (App Router) + Tailwind v4.

It ships three things:

1. **The homepage** — a full-screen video hero, Top Experiences carousel, Plan
   Your Trip, Heritage, and Events & Stories.
2. **Ask Belagavi** — an assistant that knows all 101 destinations in the
   department's official list.
3. **A public MCP server** at `/api/mcp` — the same data, for any MCP client.

---

## Running it

```bash
npm install
npm run dev
```

The site works with no configuration. Without an API key the assistant falls
back to canned replies and labels itself "not yet connected".

### Connecting the assistant

Get a key at **[console.anthropic.com](https://console.anthropic.com)** → API
keys, then:

```bash
cp .env.example .env.local
# paste the key into ANTHROPIC_API_KEY
```

Restart `npm run dev`. The panel header changes to "All 101 places in the
district" once a model is reachable.

`BELAGAVI_CHAT_MODEL` overrides the model (default `claude-opus-5`). Moving to
`claude-sonnet-5` or `claude-haiku-4-5` to cut cost needs no code change.

### Location and Google Maps (optional)

The assistant can use the visitor's location to rank destinations by distance,
plan against a time budget ("I have 5 hours"), and hand over tappable Google
Maps links. Maps links need no key.

A `GOOGLE_MAPS_API_KEY` additionally unlocks:

| | |
|---|---|
| **Geocoding** | Accurate coordinates for the 101 destinations. Free at this volume. |
| **Routes** | Real traffic-aware drive times instead of estimates. |
| **Grounding Lite** | Restaurants, hotels and weather — things the department's list does not contain. |

Enable **Geocoding API**, **Routes API** and **`mapstools.googleapis.com`**,
restrict the key to those three, and set a Cloud budget cap. Places lookups
bill at $32/1,000 after 5,000 free — the one SKU that can run up a bill.

Without the key the site degrades cleanly: OSM coordinates, estimated travel
times, and the assistant saying it cannot look up venues rather than
inventing them.

```bash
npm run geocode   # re-run whenever the destination list changes
```

**Location handling:** the browser is only asked on an explicit tap, never on
page load. Coordinates are rounded to ~100 m before they leave the browser,
held in component state only, and never logged or stored server-side.

---

## The MCP server

`/api/mcp` is a **public, read-only, stateless Streamable HTTP** MCP server.
It serves published government tourism data and makes no model calls, so it is
safe to leave open.

Add it to a client:

```json
{
  "mcpServers": {
    "belagavi": { "url": "https://<your-host>/api/mcp" }
  }
}
```

Locally that is `http://localhost:3000/api/mcp`. Inspect it with:

```bash
npx @modelcontextprotocol/inspector
```

### Tools

| Tool | What it does |
|---|---|
| `belagavi_district_overview` | What the server knows, the busiest sites, and what the data does **not** contain. Call this first. |
| `belagavi_search_destinations` | Free text over name and description; filter by taluk, category or minimum 2024 visitors; paginated |
| `belagavi_get_destination` | Full record for one slug, with the department's description verbatim |
| `belagavi_list_taluks` | The 13 taluks and their destination counts |
| `belagavi_nearby` | Destinations near a lat/lng, with distance, estimated drive time and a Maps link |

---

## Where the data comes from

Everything factual comes from the department's own list,
`Belagavi_District_New_Tourist_Places_English_Official (1).pdf` — 101
destinations across 13 taluks, January–December 2024.

```bash
npm run content        # re-extract the PDF into content/destinations.generated.ts
npm run check:corpus   # assert the assistant's knowledge base is byte-stable
```

Two layers:

- **`content/destinations.generated.ts`** — all 101, verbatim, never hand-edited.
- **`content/destinations.ts`** — the editorial overlay (hand-written summaries,
  media, site categories) plus ten photo-only entries the department's list does
  not cover. This merge is what the website, the assistant and the MCP server
  all read.

**The sourcing rule matters.** Entries with `sourced: false` carry an explicit
instruction into the assistant's prompt telling it not to state history, dates,
timings or fees for them. The department's list contains **no** opening hours,
entry fees, contact details or transport timetables — so neither the site nor
the assistant may state any. Getting this wrong sends a real person on a long
drive for nothing.

---

## Media

```bash
npm run media        # photographs, patterns and the logo
npm run media:video  # hero background video (needs `brew install ffmpeg`)
```

Source assets are large — 1.1 GB of photographs and 1.9 GB of 4K video. The
pipelines cut them to web sizes; originals in `photos/` and
`bmgtrsm ALL videos/` are never modified.

---

## Other commands

```bash
npm run verify   # production build into .next-verify, so it cannot clobber a
                 # running dev server's .next
npx tsc --noEmit
```

---

## Before this goes live

- **Rate limiting is in-memory** (`lib/rate-limit.ts`). On serverless, each
  instance keeps its own counter, so the real limit is `12/min × instances`.
  `/api/chat` spends money per request — move this to Vercel KV or Upstash
  before it takes public traffic.
- **The masthead tagline** "Land of Living Stories" came from a reference
  layout, not from the department. Confirm it.
- Several entries carry a `todo` in `content/destinations.ts` — mostly places
  we hold photography of that the official list does not cover.
- **Only 42 of 111 destinations have coordinates good enough to rank by
  distance.** OSM resolved most entries to their taluk town centre, which is
  not the place — those are deliberately excluded from "nearest" rather than
  quietly pointing people at the wrong village. Re-running `npm run geocode`
  with a Google key should fix most of them.
- **Google Maps terms:** content it returns must not be cached or stored by
  the LLM, and its attribution must be shown with the output. The code honours
  both — Google results never enter the prompt cache, and attribution is
  appended to any reply that used them. Don't move Google content into a
  cached block.
- `MEMORY.md` has the full decision log.
