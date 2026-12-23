# MEMORY.md — Belagavi District Tourism Website

Living record of this project. Read at the start of every session, updated as work
happens. Rules live in `CLAUDE.md` §2.

---

## Project Snapshot

Tourism website for **Belagavi district, Karnataka**. Client: Karnataka Tourism
Department, via Dharma. Purpose: present the district's destinations, heritage,
culture, festivals, food and travel information to prospective visitors.

**Current stage (2026-09-25):** homepage built; **Ask Belagavi is live** against
Claude Opus 5 and answering from all 101 destinations; a **public MCP server**
runs at `/api/mcp` with five tools. Location-aware itineraries and Google Maps
links work. Next.js + Tailwind v4, typechecks and production-builds clean.

**The site is bilingual (2026-09-26, branch `next-intl-foundation`):**
next-intl is the **only** translation mechanism, all 444 site-authored message
keys are in `messages/en.json`, and `messages/kn.json` is 100% complete.
`locales: ["en", "kn"]` — **285 pages**, English unprefixed and Kannada at
`/kn/*`, with reciprocal hreflang across 280 sitemap URLs.

⚠️ **The Kannada is an unreviewed machine draft and must not be deployed.**
113 of 464 strings are flagged medium confidence; `npm run translate -- --report`
lists them. A fluent reader has to go through it first — nothing is deployed
publicly today, which is the only reason the draft can sit in the repo safely.

Still English on a Kannada page, all by decision: the department's 111
destination descriptions (`EnglishContentNotice` says so on the pages that carry
them), `official-links.ts` labels, and `officials.ts` names and designations.

The homepage is hero carousel, Top Experiences, Plan Your Trip, Heritage and
Events & Stories. Every other *page* (per-destination, heritage, events,
stories, plan sub-pages, search) is not started — the homepage links to them
and they are dead today.

**Waiting on:** a `GOOGLE_MAPS_API_KEY` for accurate geocoding, live
restaurant lookup and traffic-aware drive times. Everything degrades cleanly
without it.

---

## Concept & Positioning

**"The district unfolds."** The page behaves like a slow camera move rather than a
stack of sections. The hero holds you inside one place at a time; the scroll opens
onto ivory, where photography runs off the right edge in an arch-masked carousel
that reads as a colonnade rather than a grid of cards.

- Deliberately *not* a government portal. No card grids, no stock imagery.
- Photography and natural light are the dominant visual language. Green and gold
  are accents only.
- Tone: unhurried, factual, quietly confident. No marketing superlatives.

---

## Design System

**Palette** (Tailwind v4 `@theme` tokens in `app/globals.css`):

| Token | Hex | Role |
|---|---|---|
| `--color-ivory` | `#F5F1E7` | The page. Dominant surface. |
| `--color-forest` | `#173A2A` | Scrims, nav-on-scroll, Ask Belagavi pill |
| `--color-ghats` | `#2F5D3A` | Secondary green |
| `--color-moss` | `#64734A` | Muted labels, secondary headings |
| `--color-turmeric` | `#D4A72C` | Accent **only** — hairlines, active states, arrows |
| `--color-warm` | `#E6C45F` | Kickers over photography |
| `--color-sandstone` | `#B99A70` | Hairline rules on ivory |
| `--color-charcoal` | `#18201B` | Body text |

**Type:** Cormorant Garamond (serif — destination names, headings, editorial) and
Manrope (sans — nav, descriptions, labels, all UI), via `next/font/google`. Sizes
and weights are in the scale below. Kannada (`Noto Sans Kannada`) is **not** wired
up yet — the language toggle is a UI placeholder.

**Motion:** one shared easing, `--ease-cine: cubic-bezier(0.16, 1, 0.3, 1)`.
Everything respects `prefers-reduced-motion`, including hero autoplay and Ken Burns.

**The Patterns are structural, not decoration.** The six artboards in `Patterns/`
are ivory line art on transparency — a lotus, a mandala medallion, a leafy vine, a
temple arch. They are used as: an arch **CSS mask** on every carousel card (so an
image reads as a considered object with no border, and a row reads as a
colonnade), a vine **section divider**, and low-opacity **hover watermarks**.
The arch SVG's viewBox must match the card's aspect ratio — it stretches, so a
mismatched orientation turns it into a blob. It is 3:4 today.

**Cards are borderless by rule.** No border, no shadow, no card background
anywhere — the arch mask gives a card its shape instead. The hover state carries
the design: image push (1.06 over 900ms), a turmeric rule drawing under the whole
card, a district motif surfacing in the corner, the title lifting, "Explore →"
rising, and every sibling card dropping to 50% opacity so the row focuses like
a lens.

**Type scale** (raised after the first pass read as too thin and small — nothing
on the homepage uses `font-light` any more):

| Role | Size | Weight |
|---|---|---|
| Body base | 1.0625rem | 400 |
| `.label` (nav, kickers, numerals) | 0.75rem | 600 |
| Hero destination name | clamp(2.5rem, 4.4vw, 3.75rem) | 500 |
| Hero description | 1.125rem | 500 |
| Section heading | clamp(2.5rem, 5.2vw, 4rem) | 500 |
| Card title | 1.65rem | 500 |
| Card summary | 0.9375rem | 400 |

Ivory type over photography also carries a soft `text-shadow` — weight alone
was not enough on bright daylight frames.

---

## Site Structure

Homepage only, at `app/page.tsx`:

1. `Nav` — fixed, transparent over the hero, ivory once past it
2. `HeroCarousel` — 100vw × 100svh, 5 slides, 7s dwell
3. `TopExperiences` — category index + horizontal card carousel
4. `PlanYourTrip` — full-bleed forest band over photography; 5 entry points
   + a featured itinerary card. The only dark section on the page.
5. `Heritage` — image running off the left edge, sourced copy on ivory
6. `EventsStories` — heading left, three cards right, date badges
7. `AskBelagavi` — floating assistant, bottom-right

Nav links (`Explore / Plan Your Trip / Experiences / Events / Stories / About`)
are anchors to sections that don't exist yet. Destination links point at
`/explore/<slug>`, which is **not built** — these are dead links today.

---

## Tech Stack

| Choice | Why |
|---|---|
| **Next.js 15 (App Router) + TypeScript** | Route Handlers give a first-class streaming endpoint in the same repo for the phase-2 chatbot — no separate backend, no CORS. This was the deciding factor over static HTML. |
| **Tailwind v4** | `@theme` tokens keep the palette in one place; no config file needed. |
| **`motion`** (framer-motion) | Installed, currently unused — CSS transitions covered everything so far. Remove if it stays unused. |
| **`sharp`** | Build-time image pipeline. Not `next/image` — see below. |
| **`@anthropic-ai/sdk`** 0.127 | The chat backend. Called directly — no provider abstraction, so prompt caching and tool use stay reachable. |
| **`next-intl`** 4.14 | **The only** translation mechanism — there is no second string system. `messages/en.json` holds all 446 site-authored strings under 30 namespaces, with ICU plurals, rich text, list messages (`t.raw`) and typed keys via `i18n/global.d.ts`. One locale (`en`), `localePrefix: "as-needed"`, so English URLs never gain a prefix. Guarded by `npm run check:i18n`. See Decision Log 2026-09-25. |
| **`mcp-handler`** 2.2 + **`@modelcontextprotocol/server`** 2.0 + **`zod`** 4 | The public MCP server. `mcp-handler` returns a Web-standard handler, so it mounts in a Next.js Route Handler; the MCP SDK's own HTTP transport is Express-shaped and does not. |
| **Own `<picture>` over `next/image`** | The pipeline already emits exactly the widths and formats wanted; running them through the optimiser again would re-encode finished work. |

**Deliberately NOT used:** the Vercel AI SDK or any provider abstraction — a
wrapper buys a `useChat` hook and costs direct access to prompt caching, which
is the entire cost model here. Also not used: `@vercel/mcp-adapter`, stale
since Feb 2026.

**No vector database.** The whole corpus is ~13,900 tokens against a 1M context
window, so it sits in a cache-controlled system prompt. The model sees all 111
places at once and can compare them, which retrieval could not do.

---

## Content & Assets

### The pipeline
`npm run media` reads a **hand-curated** list (`scripts/media-manifest.mjs` — not a
glob) and emits AVIF + WebP at 640/1280/1920/2560 into `public/media/`, plus a 24px
blur placeholder, writing `content/media.generated.ts`. Originals are never touched.

**Quality falls as width rises** (AVIF 70→40). A flat quality left 1920px heroes at
~660 KB; these aerials are detailed enough that it mattered. Largest hero is now
~490 KB at 1920, most under 300 KB; typical delivery is the 1280 derivative.

### What's in the archive
- `photos/` — 195 images, 40 folders, **1.1 GB**. Best are 8064×4536 drone frames
  and 6000×4000 DSLR work (single files up to 38 MB).
- `bmgtrsm ALL videos/` — 30 named MP4s, **9.3 GB**, 104–722 MB each. Unusable on
  the web without transcoding; ffmpeg is not installed on this machine.
- Loose root JPGs are only 900×620–1700×950 — **too small for a full-screen hero**.
- `Patterns/` — 6× 1000×1000 PNGs (see Design System).
- `karnataka toursim logo.png` — official mark, 2170×725. The pipeline emits it
  to `public/brand/logo.png` + `@2x`. Never recoloured or cropped; its
  "Department of Tourism" line is near-black, so the nav sits it on an ivory
  plate instead of inverting it.

### Asset gaps — real findings, need the department
1. **Not every photo is publishable.** Rejected during curation: Shabari Valley
   (powerlines, parked motorbikes), the Savadatti town aerial (corrugated roofs,
   clutter). Curation is a required step for any new section.
2. **Nature is the thinnest category.** The district's headline nature sites —
   Gokak Falls, Godachinmalki/Markandeya Falls, Naviluteertha, Dhupadal Bird
   Sanctuary — are all in the department's list but have **no stills** in `photos/`.
   There is video (`Falls.mp4`, `Gokak 1.mp4`). Nature currently runs on Sogal,
   Shabari Valley, Durga Doud and farmland.
3. **No cafe photography exists** — hence Food & Flavours (see Decision Log).
4. **7 of 19 destinations are unsourced** (see below).
5. **Photography rights/credits are still unconfirmed** for everything in `photos/`.

### Content sourcing rule
`content/destinations.ts` carries a `sourced: boolean` on every entry. `true` means
the fact came from `Belagavi_District_New_Tourist_Places_English_Official (1).pdf`.
`false` means photography exists but the department's list has no entry — copy
describes only what the photograph shows, factual fields are `null`, and a `todo`
names what to confirm. **Unsourced entries carry an explicit instruction into the
chatbot corpus telling it not to state timings, fees or history for them.**

Currently unsourced: `mudalkavi`, `halasi`, `museum`, `raamtheerth`, `chinchli`,
`shabari-valley`, `durga-doud` (plus the non-destination food/craft entries).

---

## Progress Log

### 2026-12-22 — OpenStreetMap answers the practical questions

The client asked for shop names and map pins, then widened it: "Leave Kunda.
I'm talking about everything, like where the bus stops." The department has
no such list and is not going to produce one, so the data comes from
OpenStreetMap (free, no key, ODbL).

- `scripts/fetch-osm.mjs` pulls six groups over a 5x4 tile grid of the
  district from Overpass, writing after every tile so a killed run keeps
  what it had. Three mirrors tried in turn; a mirror that answers 200 with
  an HTML error page is caught by checking the body, never `res.ok`.
- `scripts/build-osm-data.mjs` turns the dumps into `content/osm-nearby.json`
  — 2,182 points, 282 KB. Opening hours, phone and website were DROPPED:
  coverage was 13 points in 2,182, and a wrong opening time is worse than
  silence. Chains filtered. Unnamed points kept only where position alone is
  useful (ATM, toilet, bus stop, drinking water).
- `lib/local-guide/nearby.ts` matches a practical intent, resolves an anchor
  (shared location, else a named place, else the taluk's centre of gravity),
  and lists the six nearest within a radius that varies by kind — 45 km for
  a hospital, 20 km for a cafe.
- **Server only.** It is imported by `app/api/ask/route.ts` and nothing else.
  `lib/local-guide/answer.ts` runs in the browser as the offline fallback, so
  importing it there would put 282 KB of JSON in the page bundle of a site
  built for slow connections. Verified: shared client JS is unchanged at
  103 kB.
- The two fact blocks are labelled separately in the prompt. Without that the
  model answered "public toilet near Kamal Basti" by naming three temples
  first — they are what is worth seeing nearby, not an answer to that
  question.
- Nearest-first sort, with a name breaking a tie only inside a kilometre. An
  earlier named-first sort answered "nearest ATM" with a bank 22 km away.

What it covers: 66 bus stands and 67 named stops, 45 railway stations, 694
hospitals and clinics, 260 banks and ATMs, 116 petrol pumps, 195 restaurants,
7 sweet shops, 11 public toilets, 72 places to stay, 489 places of worship.

What it will not do, and the client has been told: live train or bus times
(no free API exists), auto fares (in no database), opening hours, and it
never calls anything the best or recommended.

### 2026-12-22 — Typing animation was most of the wait

Production latency measured at 2.0-2.3s warm, 12.4s cold. The panel then
fake-typed the finished answer at 400 chars/sec, adding SIX seconds to a
2,400-character reply. Capped at 1.2s however long the text: 8s to 3.2s, no
model change. The model was already the cheapest and fastest tier.

### 2026-12-22 — Gemini phrases the answers; the facts stay ours

The purely-local assistant was accurate and read like a template, which is
what the client said: "it's not at all looking like it's AI."

Now: **retrieve locally, phrase with a model.** `lib/local-guide` still finds
the places and computes every distance from real coordinates. `/api/ask`
hands that block of verified facts to **Gemini's free tier** and asks it to
write them up. The model is never asked what it knows — only to phrase what
we already proved — so it cannot invent a fort, a distance or an opening
time. There is nothing to invent from.

**Why Gemini:** no new account. The same Google Cloud key the site already
uses for geocoding works once **Generative Language API** is enabled on it.
Researched the alternatives — OpenRouter gives 50 requests/day without a
purchase, Cloudflare Workers AI 10,000 neurons/day, Groq's free limits are
not published clearly. Gemini wins on "the key already exists".

⚠️ **For the department to decide:** on Google's FREE tier, prompts and
replies may be used to improve Google's products; the paid tier excludes
that. Questions here are "where should I go for two days", not personal
data. Recorded rather than buried.

**Every failure path falls back to the local wording** — no key, over quota,
timeout, offline, upstream error. Verified: with the API still returning 403
the panel answered normally, from the local engine, with no error shown. The
assistant loses polish, never accuracy, and never goes down. That is why the
local engine was worth building first rather than bolted on as a fallback.

A reply shorter than 35% of the facts is also rejected as a dropped answer.

This reintroduces one serverless invocation per question, which the fully
local version avoided — unavoidable, since the key cannot go in the browser.
Rate limited to 20/min per client.

⚠️ **NOT YET VERIFIED: the model's actual output.** The key returns 403 until
Generative Language is enabled on it, so the quality of the phrased answers
is untested. Everything around it is tested.

### 2026-12-22 — A zero-cost Ask Belagavi

New `lib/local-guide/`: `resolve.ts` (what the question is about),
`plan.ts` (itineraries), `answer.ts` (intent routing and composition).
`lib/chat-transport.ts` now calls it instead of `/api/chat`; its shape is
unchanged, so `AskBelagavi.tsx` needed no edit and restoring a model later
is a one-file change.

Handles: time-budget itineraries ("two days", "5 hours", "weekend"),
proximity ("what's near me" via the existing geolocation button, or near a
named place), a place, a taluk, a category, capabilities, and a search
fallback.

**The planner took three attempts and the first two were bad.**

1. Greedy on visitors-per-minute: wandered. One day had **355 minutes of
   driving around 105 minutes of sightseeing** — each hop locally sensible,
   the day absurd. Added a cap on the share of the day spent driving.
2. Anchor-then-cluster, filled nearest-first: the anchor got dropped. A day
   built around Chinchali spent its budget on Chinchali's neighbours and
   never arrived. The anchor is now always the first stop.
3. Then the famous places still never appeared, because
   `TRAVEL_ASSUMPTIONS` uses **35 km/h** door to door — fair for a rural hop,
   pessimistic for a highway run, and it models Belagavi→Chinchali (68 km)
   as 115 minutes. Every one of the eight most-visited places fell outside a
   full day. Fixed by giving the planner a 0.6 driving share rather than
   changing the distance shown everywhere else on the site.

Now: two days gives Chinchali (2.0M visitors) plus its Raibag neighbours,
then Rajahamsagad Fort (972k) and its cluster. Five hours gives Sri Sogal
Kshetra (737k) and a neighbour.

Dwell times are a new assumption — 70 min for nature, 50 historic, 35
religious, 45 food — and every answer that uses them says they are ours, not
the department's, in the same way `TRAVEL_ASSUMPTIONS` already does.

`ALIASES` and `TALUK_ALIASES` are now exported from `lib/search-index.ts` and
shared, so Belgaum/Savadatti/Yellur are recognised here too. The index
itself could not be reused: it is built with next-intl's `getTranslations`,
which is server-only, and this runs in the browser.

Verified in the panel: a two-day question renders 2 lists, 12 bold runs, 8
Maps links and highlighted distances — and makes **zero network requests**.
289 pages build, `tsc`/`eslint` clean, `check:i18n` and `check:corpus` PASS,
no Anthropic code in any client chunk, `/api/chat` gone from the build.

⚠️ **Worth revisiting: the 35 km/h assumption.** It makes every distance on
the site pessimistic, not just here. Belagavi→Saundatti is about 1h45 in
reality and ~2h50 in the model.

### 2026-11-28 — Cut CDN requests per page view

Vercel's CDN request count was the cost driver. Measured one homepage view
against a production build: **82 requests, 10.5 MB**. Two causes, both fixed.

**1. Nothing under `public/` was cacheable.** Every file was served
`public, max-age=0`, so every image, poster, thumbnail and video was
revalidated on every page view — 28 requests a visit, each one billable.
`next.config.ts` now sets `Cache-Control` in two tiers:

- `immutable`, one year, for `/media/{hero,experiences,bands,features,official,publications}`.
  These are `npm run media` output, named by width, never rewritten in
  place — the URL identifies the bytes, so it is simply true.
- `max-age=86400, stale-while-revalidate=604800` for
  `/media/{officials,video}`, `/brand` and `/patterns`. These **are**
  replaced in place by hand — an official leaves and the portrait is
  overwritten at the same path. `immutable` would pin a year-old face on a
  government page with no way to flush it short of renaming the file. SWR
  still removes per-view revalidation (one request per asset per day, not
  per visitor) while a replacement appears within a day.

**2. The footer was prefetching 23 pages on every view.** Next prefetches a
`<Link>` when it scrolls into view, and the footer is on every page with
thirteen taluk links alone. Reaching the bottom of any page fired **28 RSC
prefetches, 626 KB**, for pages nobody had asked for. All footer links are
now `prefetch={false}`. The nav keeps prefetch — three links, high intent.

Measured after, same page, same method: **82 → 47 requests**, prefetches
**28 → 4**, taluk prefetches **13 → 0**, prefetch bytes 626 KB → 123 KB.

The caching win is NOT in those numbers. The automation browser does not
honour its cache — it re-requested the same asset with a 200 repeatedly — so
it could not be measured here. The headers are verified correct with `curl`,
which is what the CDN and real browsers act on; expect most of the remaining
25 asset requests to disappear on repeat views.

**Still outstanding, and it is the bandwidth rather than the request count:**
`/media/video/savadatti-fort-1920.mp4` is **6.8 MB** and loads on the
homepage. That one file is most of the 119 MB/6h outgoing. Options are a
lower bitrate, dropping the 1920 rendition, or not autoplaying video on the
homepage at all.

### 2026-09-26 — Kannada is on: 464 strings translated, /kn live, unreviewed

Commits `ea81ed1` (the translation) and `4f3c01b` (the switch). 285 pages.

**464 of 464 translated, none rejected.** 323 high confidence, 113 medium after
the retry, none low. Cost roughly 140,000 output tokens; prompt caching worked
(989 written against 9,890 read on the first pass).

**Three bugs the first real run exposed, all mine.** Worth keeping because each
was invisible until money was spent:

1. **The validator rejected the model for obeying the prompt.** `markupIntact`
   compared innermost `{…}` matches — which in
   `{count, plural, one{result} other{results}}` are the BRANCH CONTENTS, exactly
   what the prompt asks to be translated. `search.resultCount` and
   `talukPage.standfirstCount` were discarded for being correct. It now applies
   strict brace equality only where there is no plural/select, and structural
   equality where there is (same arg names, branch keywords, tags, brace counts).
   Nine cases unit-tested.
2. **Batching by string count cannot bound the reply.** Measured: Kannada costs
   about **5 output tokens per English character** with JSON keys, confidences
   and notes included. 40 strings averaged ~10,900 output tokens and the largest
   batch blew through a 16,384 ceiling, losing 42 strings. Now packed to an
   1,800-character budget against a 32,000 ceiling.
3. **A high `max_tokens` makes the SDK refuse a non-streaming request** — it
   throws before sending ("Streaming is required for operations that may take
   longer than 10 minutes"), so the first retry lost all 44 instantly. Now
   `.stream()` + `finalMessage()`, as `app/api/chat/route.ts` already does.

The write-after-each-batch and continue-on-failure hardening paid for itself
twice: the truncated batch cost 42 strings rather than 420, and the retry paid
for 44 rather than 464.

**Verified on the output**, not assumed: 444/444 keys; list messages are arrays
rather than the `{"0":…}` objects the earlier `message-tree` bug produced; both
ICU plurals keep their structure with only branches in Kannada; proper nouns
restored in Latin script (`Rattas`, `Department of Tourism`); no `⟦n⟧` left
unrestored. On the two-locale build: no link leaks, the toggle points at
unprefixed `/explore` from `/kn/explore`, `<html lang="kn">`, per-locale
canonicals, Kannada fonts still unpreloaded (101 KB on both locales).

**A process failure of mine, recorded because the lesson is not about i18n:** I
ran `node scripts/check-i18n.mjs 2>&1 | tail -2` and committed on the strength of
reading its output. A pipe reports `tail`'s exit status, so the guard's failure —
two catalogue keys dropped by an unrelated commit — did not stop the commit. The
check worked; the invocation discarded the only part that stops anything. Capture
exit codes, do not read for them.

### Next

1. A fluent reader goes through `/kn` on a dev server, `--report` order first.
2. Corrections into `messages/kn.json` — `check:i18n` refuses an incomplete
   catalogue for a live locale, so a broken edit fails the build.
3. **Do not deploy before that review.**
4. Still chasing: the department's Kannada source document for the 111
   destination descriptions, and Kannada-script search aliases (a visitor typing
   Kannada currently matches nothing — `lib/search-index.ts` aliases are
   romanised).

### 2026-09-26 — Kannada: Claude drafts it, and /kn is one line away

Two commits, `1841403` and `2f65f69`.

**The catalogue is not translated yet.** There is no `ANTHROPIC_API_KEY` in the
environment and no `.env.local`, so `npm run translate` cannot run here. The
script, and every piece of plumbing it feeds, is built and verified; the draft
itself is the outstanding step.

**`scripts/translate.mjs` now calls Claude.** The Google Cloud Translation path
it replaces had never run once — the API is not enabled on
`GOOGLE_MAPS_API_KEY`, every call 403s. `ANTHROPIC_API_KEY` already runs Ask
Belagavi, so this needs no new credential or billing decision. What it buys:

- ICU plural/select and rich-text tags are **translated instead of skipped**.
  Translate v2 needed `{count}` and `<em>` masked behind tokens and refused the
  4 plural strings outright; Claude is told to keep the syntax byte-exact and
  translate inside the branches.
- A register — formal, plain, matching sentence count. A state government site
  has a voice and Translate v2 has no notion of one.
- **A confidence and a reason per string.** `npm run translate -- --report`
  lists them least-confident-first. This is what makes a 462-unit human review
  affordable: the reviewer starts with the flagged ~40, not all of them.

Proper-noun masking is kept — never a workaround for a weak translator but a
safeguard, since a wrong place name is the error that actually misdirects
someone. **A mangled string is rejected and left in English**, not published:
if the proper-noun tokens or an ICU placeholder come back altered, the run names
it at the end. The cache is written after every batch, so a mid-run failure
costs a batch rather than 462 strings.

`messages/kn.partial.json` → `messages/kn.json`. The `.partial` was the
safeguard; it is retired because the real one is the review, and `check:i18n`
check 4 already refuses an incomplete catalogue for a live locale.

**Also fixed: no script had ever loaded `.env.local`** — no dotenv, no flag —
so `translate` and `geocode` only ever saw shell variables. Both now run with
`--env-file-if-exists=.env.local` (Node 26).

**All of the `/kn` plumbing is in, and inert.** Adding `"kn"` to
`routing.locales` is genuinely the whole switch; proved by doing it with a stub
catalogue, checking everything below, and reverting.

- **Locale-aware links.** 20 files imported `next/link`, plus five internal
  `<a href={…}>` that bypassed Link. All now use the `Link` from
  `@/i18n/navigation` that had been exported and unused since day one. On a
  `/kn` page a plain href leads silently back to English — verified zero such
  hrefs across the `/kn` tree.
- **The toggle is back, route-based**, as one component rather than markup
  duplicated twice. It renders nothing at one locale (a dead toggle has been
  removed from this header twice). It does **not** use `<Link locale="en">`:
  that emits a prefix even for the default locale, so switching to English gave
  `/en/explore`, measured as a 307 to `/explore`. It uses `localePath()`
  instead. It carries the query string via `useSyncExternalStore`, not
  `useSearchParams`, which from the layout would have forced a Suspense
  boundary on all 145 pages.
- **Kannada fonts, and a 212 KB mistake caught only by measuring.** The obvious
  implementation looked right and was not: `next/font` preloads any face whose
  className renders, so every ENGLISH page preloaded both Noto faces — 5 files,
  314 KB, of which 212 KB was Kannada an English reader can never see. Exactly
  the cost these faces were deleted for in September. `preload: false` plus
  adding the tokens only on a non-English document → 3 files / 101 KB on both
  locales, `@font-face` and `:lang(kn)` intact so Kannada still renders on
  demand. **Do not "optimise" this back by adding preload.**
- `:lang(kn)` keeps **the Latin faces first** in both font stacks, so proper
  nouns left in Latin script keep Cormorant and Manrope.
- **`EnglishContentNotice`** says why the description is English, on the three
  pages carrying department prose. Nothing in English, nothing at one locale.

### What is left

1. Put `ANTHROPIC_API_KEY` in `.env.local`, run `npm run translate -- --all`.
2. A fluent reader reviews `/kn` on a dev server, `--report` order first.
3. Add `"kn"` to `routing.locales`. One line.

### 2026-09-26 — Code review of the i18n work: one real bug, two new guards

Reviewed all 10 i18n commits. Four commits of fixes (`c016663`..`2814af3`).

**The one real bug — `npm run translate` would have crashed every Plan page in
Kannada.** Its `nest` did not know about arrays, so it rebuilt every list
message as `{"0": …, "1": …}` instead of `[…]`. `t.raw()` would then hand a
component an object and `.map()` would throw — the Plan pages' `confirm`
bullets, the heritage script lines, the guide's contents.

It hid for two compounding reasons, both worth remembering: the script has
**never been able to run** (Cloud Translation is not enabled on the key), so
nothing exercised it; and the round-trip test written when it was retargeted
passed because **the catalogue had no arrays yet** — they arrived two commits
later with the Plan pages. A test that passes before the feature it guards
exists is not a test.

`flatten`/`nest` were also duplicated across `translate.mjs` and
`check-i18n.mjs`, and the two copies disagreed about exactly this case. Now one
`scripts/lib/message-tree.mjs`.

**Two guards added, both fault-injected:**
- **Check 6** — `message-tree.mjs` must round-trip `en.json`. Restoring the
  array-blind `nest` fails the build.
- **Check 7** — every page and layout under `app/[locale]/` must call
  `enterLocale`. The "page with no i18n silently loses its static prerender"
  trap was documented in three places and enforced nowhere, and it has no
  visible symptom. `not-found.tsx` and the `[...rest]` catch-all opt out with
  stated reasons.

**`lib/messages.ts`** replaces four blind `as string[]` casts on list messages
with `messageList(raw, key)`, which throws naming the key. A blind cast turns a
deformed catalogue into `.map is not a function` from inside a component,
identifying neither the key nor the file. It throws rather than degrading: these
lists are the department's outstanding questions, and rendering nothing where a
list of commitments belongs is worse than failing the build.

**Comments that had gone stale or were overclaiming.** `content/plan.ts` still
said "every dynasty and date below is drawn from [the PDF]" after those
sentences moved to `heritage.teaser.body` — load-bearing provenance pointing at
nothing. It now names the keys and says not to edit them without re-checking the
source; JSON cannot hold that note, so it has to live beside the data. And
`i18n/params.ts` claimed a page "cannot read its locale without declaring it",
which was simply untrue until check 7 made it so.

**Catalogue duplication, reviewed and mostly kept.** 23 strings appear under
more than one key. Only one was real: all five `planPages.*.eyebrow` held
"Plan Your Trip", one section label wearing five keys. The rest — "Events" as
`nav.events`, `footer.events`, `events.title`, `search.groupEvents` — are the
same English word in different UI roles, and a Kannada translator may want a nav
label to read differently from a page heading. Collapsing them would save lines
and cost the translation its freedom.

**Client payload, measured properly:** 9.5 KB of the 33.2 KB catalogue reaches
the browser (29%), of which `mediaAlt` is 2.4 KB — the cost of `Frame` being
compiled into the client bundle by its four client callers. Net 23.7 KB of JSON
stays server-side on every page.

**Hygiene:** `next build` **appends its dist directory's types to
`tsconfig.json`**, so each throwaway measurement build (`.next-kn`,
`.next-nopick`) left a dead `include` entry. Removed, and `.gitignore` now
covers `.next-*/` with that side effect written down beside it.

Verified after every fix: tsc clean, eslint 0, `check:i18n` PASS (all 7),
`check:corpus` PASS on the unchanged golden hash, 145 pages, 141 prerendered
files, sitemap byte-identical at 140 URLs, and every list message still
rendering.

### 2026-09-25 — Geetha Kaulagi has her photograph

Supplied the same day the monogram went in, so it is already gone. Cropped
from a 1221×1289 portrait to 230px — the same size as `rohit-singh`, and
2.6× at the 88px render, so she is among the sharp ones rather than the soft
ones.

The crop was set by rendering four framings beside Mohammad Roshan and
matching the scale, then widened once (760px → 840px of source) because the
first pass sat tighter on the face than the two men either side of her.

**The monogram fallback stays in `Portrait`.** It is unused today, but the
next appointment will very likely arrive without a photograph too, and
rebuilding it then would be silly. `photo?: false` remains in the type.

Every portrait file is now referenced and every reference has a file — six
each, none orphaned.

Still open: proper portraits for **Dr. G. Parameshwara** and **K. J. George**,
who remain at 98px from the ministers banner.

### 2026-09-25 — A back link on every destination page

Landing on a place from a taluk listing, there was no visible way out. A
breadcrumb existed, but the hero is full-bleed with `pt-40`, so it sat below
the fold — you had to scroll past the photograph to find the way back.

`DestinationHero` now opens with **"← Back to <Taluk> taluk"**, or "Back to
all places" for the seven destinations with no taluk. 44px target, ivory over
both the photographic and the forest ground.

**A real `<Link>`, not `history.back()`.** `back()` is wrong on a page opened
cold — from search, or a shared URL — where it leaves the site entirely, and
it cannot be middle-clicked or followed by a crawler. The taluk is a fact
about the place, so the destination is always known without needing history.

The breadcrumb below stays: it carries the "Explore" level too, and serves
orientation while reading rather than escape on arrival.

Verified: 149 pages build, `tsc` and `eslint` clean, `check:corpus` PASS. All
**111** destination pages carry it. On mobile it clears the header at 44px
with no overflow; the no-taluk case resolves to `/explore`.

### 2026-09-25 — Mohammad Roshan carries his IAS suffix

`Mohammad Roshan` → `Mohammad Roshan, IAS` in `content/officials.ts`, matching
Rohit Singh, IAS in the same row. It flows to the caption and the portrait's
alt text from the one field.

### 2026-09-25 — "Where this comes from" off the About page

Removed the two provenance columns; kept the contact block beneath them and
renamed the section "Who publishes this site". See the Decision Log.

Cleared four unused computations and two imports the block had needed, and a
"Browse all 111 places" link the earlier counts sweep missed — so `/about`
now has no place counts at all.

Verified: 149 pages build, `tsc` and `eslint` clean, `check:corpus` PASS.
"Where this", "The source" and "What it does not contain" all gone from the
prerendered page; contact details, the department links and the source
attribution all still there.

### 2026-09-25 — The "to be confirmed" block comes off the public site

Removed from `/heritage`, `/about`, `/stories`, `/events`, each event page,
every `/plan/*` page and the weekend itinerary — eight places — and the
component deleted. The per-destination `todo` line went with it.

The `confirm` and `todo` data stays, annotated as no longer rendered: it is
the brief for what the department still owes us, and losing it would lose the
record. See the Decision Log for what was kept and why.

Verified: 149 pages build, `tsc` and `eslint` clean, `check:corpus` PASS.
**"confirmed with the Department" now appears on zero prerendered pages**,
down from 11. The nine remaining "to be confirmed" strings are event dates,
which is ordinary public copy.

### 2026-09-25 — "Temples" is now "Religious Places"

Category 03 renamed. The label only — **`id` stays `"temples"`**, because it
is the value in `?category=temples`, in the grid's `data-category`, and in
any filter link already shared. Renaming the key to match the label would
break those and buy nothing; the label is what a visitor reads, the id is a
key.

The name is also more accurate: the 76 places in that bucket include dargas,
basadis, mutts and a church, not only temples.

**The corpus guard earned its keep.** `lib/corpus.ts` prints the category
labels into the assistant's reference, so the rename changed the corpus and
`check:corpus` failed with the old golden hash — exactly what it is for.
`GOLDEN_SHA256` updated to
`d5f705e8355b01a617837af40c0a76273f34906ee5c8ec91f655de7963c8e86f`, with the
reason recorded beside it. One prompt-cache miss, then it warms again.

Verified: 149 pages build, `tsc` and `eslint` clean, `check:corpus` PASS. In
the browser the control reads "03 Religious Places", the filter still returns
76 places, and the URL is still `?category=temples`.

### 2026-09-25 — Geetha Kaulagi replaces Soumya Bapat; Sadashiv Badiger removed

The district row is now Mohammad Roshan, **Geetha Kaulagi** (Joint Director,
Tourism Department, Belagavi Div.) and Rohit Singh. Both removed portraits
are deleted, not just unlinked.

**No photograph was supplied for Geetha Kaulagi**, so `Portrait` gained a
fallback: `photo: false` renders a monogram — her initials in a sandstone
circle — instead of the image. A stock silhouette or a borrowed face would
both be worse; the monogram holds the row's rhythm and is honest about what
we have. Drop a `geetha-kaulagi.webp` in and remove the flag when one
arrives; it is in Open Questions.

**This settles the duplicate Deputy Director.** Badiger and Rohit Singh both
read "Deputy Director / Tourism Department, Belagavi", which was flagged on
2026-09-25 as more likely a succession recorded by halves than two concurrent
posts. The client removing Badiger confirms it. That open question is closed
and the note in `content/officials.ts` updated to say so.

Verified: 149 pages build, `tsc` and `eslint` clean, `check:corpus` PASS.
Geetha Kaulagi and her "GK" monogram are in the prerendered `/about`; both
old names gone; the five portrait references all have files and no file is
orphaned.

### 2026-09-25 — The state ministers are replaced

The row was out of date. Now, from a banner the client supplied
(`public/brand/Ministers 2026.webp`):

- **D.K Shivakumar** — Hon'ble Chief Minister (was Deputy)
- **Dr. G. Parameshwara** — Hon'ble Deputy Chief Minister (new)
- **K. J. George** — Hon'ble Minister for Energy and Tourism (new)

Out: **Siddaramaiah** (was Chief Minister), **H.K Patil** (was Tourism), and
**Satish Jarkiholi**. Their portrait files are deleted, not just unlinked.

⚠️ **Dropping Satish Jarkiholi was a judgement call, not an instruction.** He
held a DISTRICT post — In-charge Minister for Belagavi — and the banner lists
only the three state ministers, so there was nothing to update him from.
Leaving one stale entry beside three fresh ones is the worse error on a
government page, so he came out. Raised with the client; in Open Questions.

Shivakumar keeps his existing 152px portrait from the first composite rather
than the new banner's — compared side by side, the old crop is sharper and
better framed. The two new portraits are **98px**, cut from a 2000×165
banner: against an 88px render that is **1.1×**, effectively no retina
resolution and visibly softer than the rest of the row. Upscaling would not
help. Added to Open Questions.

Verified: 149 pages build, `tsc` and `eslint` clean, `check:corpus` PASS. All
three new names in the prerendered `/about`; all three old names gone; seven
portraits referenced and no dead references to the deleted files.

### 2026-09-25 — The films move up, below Heritage

The video carousel now sits straight after Heritage ("A meeting point of
empires and cultures") rather than last on the page. The films are the
district's history and landscape on screen, so they read as a continuation of
that section rather than as an appendix below the footer links.

It also fixes something that was wrong at the bottom: the carousel is
`bg-forest` and so is the footer, so as the last section it ran straight into
the footer with no visual break. The order is now ivory → forest → ivory,
which is the page's existing rhythm.

Renamed the heading while moving it. It was "See the district / **before you
go**", and Publications two sections down is "Read the district / **before
you go**" — the same construction twice on one page reads as a template. The
films are now "See the district / on film".

Verified: 149 pages build, `tsc` and `eslint` clean, `check:corpus` PASS.
Section order in the browser: Hero, Top Experiences, Plan, Heritage, Films,
Events, Publications — alternating forest and ivory throughout.

### 2026-09-25 — Favicon, and the department's YouTube channel

**Favicon.** The client's `favicon_io` set (the state emblem, matching the new
masthead) is installed via Next's App Router conventions: `app/favicon.ico`,
`app/icon.png`, `app/apple-icon.png`. The 512px icon was 304 KB and is now
79 KB; apple-touch 54 KB → 16 KB.

The generator's `site.webmanifest` was **not** shipped — empty `name` and
`short_name` (an installed icon with no label) and `#ffffff` for both colours,
which is not this palette. Replaced with `app/manifest.ts`: real name,
forest `theme_color`, ivory background.

**YouTube.** Scraped `@BelagaviTourismofficial` — all **52** videos. The
channel page only renders 30, so the rest came through the innertube
continuation API. YouTube has moved from `videoRenderer` to
`lockupViewModel`; a parser looking for the old shape finds zero videos and
reports success.

**Homepage carousel** (`components/video/VideoCarousel.tsx`), last section
before the footer, with the subscribe call to action. 38 cards — one per
place, re-uploads excluded.

Two deliberate choices, both about not leaking visitors to Google:

- **No embeds.** An iframe per card loads YouTube's player and cookies for
  everyone who scrolls past, on a government homepage, before anyone has
  chosen to watch. Each card is a plain link.
- **Thumbnails are our own copies** in `public/media/video/`, not hotlinked
  from `i.ytimg.com`, for the same reason. 52 at 640×360 = 1.6 MB, lazy.

Scroll-snap, not a JS carousel: the row is a real scrolling list, so trackpad,
touch, scrollbar and keyboard all work without us writing them. The arrows
only nudge `scrollLeft`, and are `aria-hidden` — a keyboard user reaches the
same links by tabbing.

**Only 8 of 52 are linked to a destination, and that is the point.** See Open
Questions. A fuzzy matcher was written and thrown away: it matched "Chachadi
Fort" to Adi because "adi" is inside "Chachadi", and "Shri Mayakka Devi
Temple" to "Sri Mavuli Devi Temple, Kankumbi" at 107 against a runner-up of 17
— a six-fold lead and still wrong. `scripts/match-youtube.mts` now accepts
**only** an exact name or an exact alias phrase; fuzzy runs but is advisory,
written to `content/youtube-review.json` for the department.

Alias matching is by PHRASE, not by word: `alt` holds "yellur gadh yellur
fort", and splitting on spaces would index "fort" alone, matching every fort
in the district.

Verified: 149 pages build, `tsc` and `eslint` clean, `check:corpus` PASS.
Homepage ships 38 cards, the subscribe link, **no `<iframe>` and no
`i.ytimg.com`**; the film block appears on kittur-fort, halasi and hidkal-dam;
favicon, icon, apple-icon and manifest all serve 200.

### 2026-09-25 — Ask Belagavi answers in blocks, with the numbers picked out

The assistant was replying in long unbroken paragraphs. Two causes, both fixed.

**The prompt was asking for it.** "How to answer" literally said *"Use plain
prose … otherwise write sentences."* Replaced with a **Shape** section: lead
with one sentence, never a paragraph over three sentences, anything that is a
list goes in a list, blank line between blocks, ~150 words (250 for a full
itinerary). Plus a **What to put in bold** section — bold is for place names
heading a list item and for stage headings (`**Morning**`, `**Day 2**`), and
for nothing else, because bolding a whole sentence bolds nothing.

**The renderer could not express structure.** `RichText` only did links, bold
and `<br>` — a list arrived as prose no matter how the model wrote it. It now
parses blocks: `- `, `* `, `•` and `1.` become a real `<ul>` with the site's
turmeric rule as the marker, blank lines separate paragraphs.

**Distances and times are highlighted automatically**, in a gold chip. Done in
the renderer, not by asking the model to bold them — the model is inconsistent
about it, and the prompt now explicitly tells it *not* to, so the two do not
fight. The regex is deliberately narrow (km / kilometres / hours / minutes and
their short forms, including ranges like "40–60 minutes"). Bare `m` for metres
is excluded — it fires inside ordinary words. Visitor counts and years are
excluded too: if everything is highlighted, nothing is.

Link labels are not run through bold or highlight — a gold chip inside an
underlined link reads as two controls stacked.

**The message container had to stop being a `<p>`.** A `<ul>` inside a `<p>`
is invalid; the browser closes the paragraph early and React reports a
hydration mismatch. It is a `<div>` now, carrying the same typography.

Verified live against the real API, not a mock: one question produced 3
lists / 8 items / 18 bold runs, and 13 highlighted measurements — "60
minutes", "48 km", "5 hours", "20 km", "25 minutes" — with nothing else
caught. 145 pages build, `tsc` and `eslint` clean, `check:corpus` PASS.

### 2026-09-25 — Rohit Singh, IAS added to the district group

Eighth office-holder on `/about`, in "District Administration and Tourism
Department, Belagavi", from `public/brand/Rohit singh.jpeg`. The group is now
four, which fills the row.

The source is an 800×800 full-length office portrait, not a head-and-shoulders
circle like the other seven. Cropped to 230×230 centred on (400, 475) —
picked by rendering four framings beside an existing portrait and matching
the scale, rather than guessing a box. At 230px it is the sharpest of the
eight (2.6× at the 88px display size) and the only one not limited by the
composite's 152px circles. Same circular alpha mask; corner alpha 0, centre
255.

⚠️ **Two entries now read "Deputy Director / Tourism Department, Belagavi"** —
Sadashiv Badiger and Rohit Singh. Added exactly as instructed and NOT
reconciled: that duplication is usually the shape of a succession recorded by
halves, or of two posts whose designations differ. Raised with the client and
recorded in Open Questions and in `content/officials.ts`.

Note for later: the portrait files are deliberately **not** all one pixel
size. Every one is square, and the tag's `width`/`height` are an aspect-ratio
hint for layout stability, not a rendered size.

Verified: `tsc` clean, `eslint` clean, 145 pages build, `check:corpus` PASS.
All four district names in the prerendered `/about`, eight portraits
referenced, all eight fetch 200 at their stated dimensions.
### 2026-09-25 — i18n finished: next-intl is the only string system

**8 commits on `next-intl-foundation`, `bebeefd`..`342ad19`.** The earlier
half of this (all pages under `app/[locale]/`, ~300 strings extracted) was
uncommitted when the session started; it is now committed as `bebeefd` and the
rest built on top. Every step verified: `tsc` clean, `eslint` 0,
`check:i18n` PASS, `check:corpus` PASS on the **unchanged** golden hash,
145 pages build, 141 prerendered HTML files.

**The end state.** `messages/en.json` holds **all 446 site-authored strings**
across 30 namespaces. `content/*.ts` holds data only: slugs, hrefs, media
refs, coordinates, numbers, dates, contact details, and the department's own
sourced text. There is no second translation mechanism.

**What was deleted:** `components/site/LanguageProvider.tsx` and
`content/ui-strings.ts`, plus both inlined EN/ಕನ್ನಡ toggles in `Nav`. Until
then both systems ran in the same render — `Nav`, `Footer` and `MoreMenu` each
called `useLang()` *and* `useTranslations()`, and 11 strings existed twice.
The header has no language control now; that is honest, since it switched 23
chrome strings while every destination description stayed English. All 23
Kannada strings are preserved in `messages/kn.partial.json`, which nothing
loads.

**Two real bugs, both silent.**

1. **The typed message keys were never checked.** `i18n/global.d.ts` imported
   `./i18n/routing` and `./messages/en.json` from *inside* `i18n/` — neither
   resolved — and `skipLibCheck: true` suppressed the error, so `tsc` exited 0
   while `Messages` was an error type. Fixing two paths turned the guarantee
   on and immediately broke the build in two opposite directions (see below).
   ⚠️ **If a deliberately bogus key ever stops being a type error, suspect
   those two imports first.**
2. **`LanguageProvider` fought the server over `<html lang>`** — it assigned
   `document.documentElement.lang` in an effect while the layout renders
   `<html lang={locale}>`. Harmless at one locale, wrong at two.

**`params.locale` must be `string`, not `Locale`.** Next generates its own
props type per route and checks our exports against it; there `params` is
`Promise<{ locale: string }>`. Declaring `Locale` is *narrower than the
contract* and fails the build's validator — a handler accepting only `"en"` is
not valid for a route callable with any string. New `i18n/params.ts` narrows
once: `enterLocale` validates + calls `setRequestLocale`, `localeOf` validates
for `generateMetadata` (which runs outside the configured render). An unknown
locale is `notFound()`, not a fallback — `/de/explore` quietly serving English
is a soft 404. **`setRequestLocale` lives inside `enterLocale` deliberately**,
so the "page with no i18n silently loses its prerender" trap cannot be
re-entered by omission.

**Typed keys reject template literals unless the slug is a literal union**, so
`EventSlug`, `HeroSlug`, `PublicationSlug` and `PlanSlug` are now closed sets.
For optional per-item messages (only 2 of 3 events have a date caveat) the
data **names its own message key** — `dateNote?: "cards.kittur-utsava.dateNote"
| …` — so the field's type IS the set of keys that exist. `t.has()` cannot
type-check across a union where the key is missing for one member.

**`getTranslations<never>()` is the ROOT translator**, the one taking full
dotted keys. Leave the generic off and it defaults to a namespace. Used by
`lib/search-index.ts`, which reaches across five namespaces.

**Client payload cut.** `NextIntlClientProvider` was bare, so all strings
reached every page. Only 14 of 30 namespaces are used by any `"use client"`
file. With `pickNamespaces`, /stories went 133,370 → 118,283 bytes of HTML and
80,468 → 66,337 of RSC payload — about **4.4 kB gzipped off each, per page**.
Next's "First Load JS" figure does not move; the catalogue was never in the JS
chunks. `planPages` (five pages of copy) stays server-only: `Footer` needed
five headings, so the layout resolves them and passes them down, like
`SiteSearch docs={…}`.

**Two deliberate duplications, both guarded.** `CATEGORIES[].label` stays in
`content/destinations.ts` because `lib/corpus.ts` puts it in the assistant's
prompt under a golden hash and is built by a plain Node script that cannot
call next-intl. `content/media.generated.ts` keeps its `alt` because
`scripts/prepare-media.mjs` writes it and **cannot be re-run without the
1.1 GB `photos/` directory, which is not in the repo**. In both cases the
catalogue is what renders and `check:i18n` fails the build on drift.

**Not translated, on purpose:** the department's destination text (corpus +
their Kannada to supply), `content/official-links.ts` labels (they title
English pages on other domains), and `content/officials.ts` names *and*
designations — a verbatim transcription from a client image, where the state
publishes its own Kannada titles and ours would be an invention.

**`/kn` was tested for real, then reverted.** With `locales: ["en", "kn"]` and
a throwaway `kn.json`: 145 → 285 pages, sitemap 140 → 280 URLs each carrying
reciprocal `hreflang`, `/kn/explore` declaring its own canonical, en + kn +
`x-default` alternates per page, `<html lang="kn">`. New `lib/canonical.ts`
replaced 16 hardcoded canonicals — with `as-needed` prefixes a bare path
silently means the default locale, so every Kannada page would have declared
the English URL canonical, the exact bug the first `/kn` attempt had to fix.
The homepage had no canonical at all and now does.

**`npm run check:i18n`**, run by `npm run verify` before building, deliberately
avoids the type system (see bug 1). Five checks: every key resolves; every
string is referenced; `categories.*` and `mediaAlt.*` match their data
counterparts; locale files hold no unknown key (and none missing once live);
every client-component namespace is in `CLIENT_NAMESPACES`. **All were
fault-injected and confirmed to fail.**

**Visible-text diff against `bebeefd` across 21 pages** shows exactly three
change classes and nothing else: the toggle gone (`English | ಕನ್ನಡ`), "Explore
by taluk" → "Browse by taluk" (it disagreed with `/explore`'s own heading), and
ASCII `'` → typographic `’` in strings that came out of content files, matching
the catalogue's existing convention. Prerendered file sets are **identical**,
141 files — no page lost its prerender.

**Still English and still open:** Kannada content itself. `npm run translate`
now drafts `messages/kn.partial.json` from `en.json` (masking proper nouns,
ICU placeholders and markup, skipping ICU plural/select as human work) but has
**never run** — Cloud Translation is not enabled on the key. See
`messages/README.md` for the order of operations.

### 2026-09-24 — The office-holders are on /about

Seven portraits with names and designations: the Chief Minister, Deputy Chief
Minister, District In-charge Minister and Minister of Tourism under one
heading; the Deputy Commissioner, Joint Director and Deputy Director under
another. New `content/officials.ts` and `components/about/Portrait.tsx`.

**Not shipped as the supplied image.** The client's file is one 900×496
composite with the names baked into the picture. Dropped in as-is it would
scale to 0.38 on a 343px phone, rendering the designations about **5px
tall** — plus baked-in text ignores the site's own text-size control, cannot
be translated, cannot be searched and gives a screen reader nothing at all.

So the seven circles were located in the source and cut out (all exactly
152×152; row 1 at x 32/261/491/720, row 2 at x 80/368/648) and the words
retyped as real text. 91 KB composite → 37.6 KB for seven files. The original
composite stays in the repo untouched.

Each crop is a square containing a circle on white, so a circular alpha mask
is baked into every file — otherwise the corners would read as white squares
on ivory, the same trap as the state emblem earlier today. **Do not add
`rounded-full`**: it would clip inside the existing ring and shave it.

Names and designations are transcribed **verbatim**, including "D.K
Shivakumar" with no space after the initials and "Dist. Incharge Minister".
DTDC is left unexpanded — the source does not say what it stands for, and
guessing at the name of a statutory committee is exactly the invention to
avoid.

`Portrait` is its own component rather than a function in the page, because
the `no-img-element` lint exception is scoped file by file on purpose and
widening it to a whole page would be broader than the reason for it.

⚠️ **This list goes stale silently** — see Open Questions. Two entries added
there: confirming the office-holders, and asking for higher-resolution
portraits.

Verified: `tsc` clean, `eslint` clean, 145 pages build, `check:corpus` PASS.
All seven names in the prerendered `/about`, seven portraits referenced, files
serve, corner alpha 0 and centre alpha 255, no overflow at 375px.

### 2026-09-24 — The state emblem replaces the tourism wordmark

Masthead and footer now use the Karnataka state emblem the client supplied
(`public/brand/belagavi District logo.png`) instead of the Karnataka Tourism
lockup. `logo.png` / `logo@2x.png` are kept, unreferenced, in case the
wordmark comes back.

**The supplied file has a solid white canvas and no alpha** — #ffffff against
our ivory #f5f1e7, a delta of up to 24 in blue, which would have rendered as
a visible white rectangle on the masthead plate. `district-emblem.png` is the
same artwork with that canvas flood filled to transparency **from the border
inwards**, not by a global white threshold: the shield's interior is white
too, and a threshold would have punched holes through it. The border fill
cleared 45% of the pixels and left the shield intact. The original file is
kept untouched beside it, per CLAUDE.md.

The mark itself is not altered — no recolour, no crop, no rescale. Only the
canvas behind it changed.

**No `@2x`.** The source is 147×127 and renders at 48px tall in the masthead,
so it already covers 2.6× density. A @2x could only be an upscale: a bigger
file for a softer image.

The footer's `bg-ivory p-2` plate is gone — the tourism wordmark needed it to
stay legible on forest, the transparent emblem does not. The two lines
beneath still say "Government of Karnataka" and "Department of Tourism" in
words, which is where that attribution now lives; the masthead no longer
shows it visually, since the emblem carries no wordmark.

Verified: `tsc` clean, `eslint` clean, 145 pages build, `check:corpus` PASS.
Shipped HTML references `district-emblem.png` three times and the old logo
zero times; the file serves at 11 KB. Composited against both ivory and
forest offline — no white fringing (1.4% brighter-than-ivory pixels, which is
the shield's own white).

### 2026-09-24 — Shadows off the "More" panel, and the same trap caught again

The dropdown's labels rendered dark-on-ivory with a black halo. Not a
styling choice — the panel is a child of the header's link row, and over the
hero `Nav` puts a heavy dark `text-shadow` on that row so ivory type survives
a bright sky. The panel inherited it.

This is the **third** time this shadow has caused a bug, so the constant now
lives in `components/site/nav-shadow.ts` with the rules written down:

1. It goes on the link row and the utilities, never on `<nav>` or `<header>`
   — higher up it inherits into the masthead and halos dark green type on its
   ivory plate. (Already known; the comment lived in `Nav`.)
2. Anything opaque *inside* the row must set `textShadow: "none"` to opt out.
   That is this bug.
3. **A `<button>` does not inherit it the way an `<a>` does.** Found while
   fixing the above: Explore/Events/About carried the shadow over the hero
   and "More" alone did not, so it was the one header item washing out
   against a bright sky. The button now sets it explicitly.

Own module rather than an export from `Nav`, because `Nav` imports
`MoreMenu` — importing it back would close a cycle.

Also dropped the panel's `shadow-2xl`; the border carries it, and flat suits
the rest of the site. Border nudged to `sandstone/40` to hold the edge
without the drop shadow.

Verified: `tsc` clean, `eslint` clean, 145 pages build, `check:corpus` PASS.
Over the hero all four header items now report a shadow; the panel and every
link in it report `none`; no `text-shadow` on `<nav>` or `<header>`.

### 2026-09-24 — A "More" menu in the header

Added `components/site/MoreMenu.tsx` and `MORE_MENU` in
`content/official-links.ts`, mirroring the department's own "More" menu:
Events and Opportunities, News, Belagavi District page, Contact Us. All four
URLs read off belagavitourism.com and checked with a request.

**About Us is deliberately not in it.** This site has its own `/about`, it is
already in the header, and two "About" entries going to different places is
worse than one. The client asked for exactly this.

**Built as a WAI-ARIA disclosure, not `role="menu"`.** Everything inside is a
plain link to another page; `menu`/`menuitem` is for application commands and
would tell a screen reader to expect arrow-key semantics that do not exist,
while suppressing the link role the reader actually needs.

Opens on click, never hover alone — a hover menu is unreachable by keyboard
and does not exist on a touchscreen. Closes three ways, each covering a case
the others miss: **Escape** (returns focus to the button, so the tab position
survives), **pointerdown outside** (`pointerdown`, not `click`, or a click on
a link inside fires after navigation starts and the menu is still open on
return), and **focus leaving the group** (tabbing past the last link fires
neither). The panel uses `hidden`, not opacity — an invisible panel still in
the tab order is worse than none.

On a phone there is no dropdown: the four are simply listed under an
"Official portals" heading inside the open menu. A disclosure inside an
already-open menu is a second layer for no gain.

Labels stay English even in Kannada — they are titles of English pages on
other people's domains, so translating the label but landing on English is a
promise we cannot keep. The button itself is translated (`nav.more`).

Verified: `tsc` clean, `eslint` clean, 145 pages build, `check:corpus` PASS,
no overflow at 375px. All four behaviours tested in the browser; About Us
absent from the panel and still present in the header.

### 2026-09-24 — The footer carries the official portal links

Added `content/official-links.ts` and an official-portal band in the footer,
taken from belagavitourism.com's own footer. 19 outbound links, every URL
read off the department's site and **checked with a request** on 2026-09-24 —
a footer is exactly where an invented URL survives longest unnoticed.

- **District Administration** (`belagavi.nic.in`) — portal, Deputy
  Commissioner, contact, feedback, help, who's who, district history.
- **Karnataka Tourism Board** — Karnataka Tourism, the Tourism Policy page,
  the policy PDF, the KTP 2015–2020 stamp duty notification, NIDHI
  registration (Ministry of Tourism), Incredible India.
- **Statutory row** — Terms and Conditions, Privacy Policy, complaints /
  feedback / copyright, contribute, events and opportunities, and the
  official district site.

The statutory pages are **linked, not restated**. They are the department's
text; hosting our own copy would mean a revision on their side needs a deploy
on ours, and two versions of a privacy policy is worse than one.

**Two links on the official footer are broken and were NOT copied:**
- `kttf.karnatakatourism.org` ("KTTF Registration for Organizers") → **522**,
  Cloudflare cannot reach the origin. Broken on the department's own site.
- `karnatakatourism.org/department/index.php/tourism-policy/` → **404**.
  Replaced with the board's live policy page, which is where
  `karnatakatourism.org/tourism-policy/` redirects. The other candidate,
  `/department/tourism-policy/`, is a soft-404 — it returns 200 with the
  generic title and no policy text. Do not use it.

Also not copied: the Icons8 credit (theirs, not ours — we do not use Icons8,
so repeating it would be false), and their three separate links to the same
complaints page, which are one link here.

Office address, phone and email were already in `DISTRICT_OFFICE` and did not
need adding.

Fixed in passing: the footer's two publication links were the only outbound
links without a screen-reader note, so they announced with no indication they
leave the site. All 21 now carry one, plus `noopener noreferrer`.

Verified: `tsc` clean, `eslint` clean, 145 pages build, `check:corpus` PASS,
no horizontal overflow at 375px, every link in the shipped HTML.

### 2026-09-21 — The Ask Belagavi pill goes gold and turns; the mobile menu clears it

**Overlap.** The pill is `fixed bottom-5/7` at `z-70`, the mobile menu overlay
is `z-60`, so the pill floats over the open menu — intended, but it was
landing on the utilities row and clipping the language toggle to "ENGLIS".
The row is lifted clear (`pb-24 sm:pb-28` on the overlay's column) rather than
the pill being hidden, because the point of the pill is to stay reachable.
28px of clearance now, and the row no longer intersects it at all.

**Gold pill.** `bg-forest` → `bg-turmeric`. The label had to flip with it:
ivory on turmeric measures about **2:1**, forest on turmeric **5.59:1**, which
clears AA for this size. The ring went forest too — a turmeric ring on a
turmeric pill is not a ring — and a drop shadow replaces the separation the
dark fill used to give it over the hero video.

**New: `<PatternMask>`** in `components/ornament/Pattern.tsx`. The ornament
PNGs are ivory line drawings, right on a dark ground and nearly invisible on
a light one, so the mandala dissolved into the gold. It renders the same file
as a CSS mask over `bg-current` instead of as an `<img>`, so the ornament
takes `currentColor` and can sit on anything. Available anywhere the ornament
needs to be a colour other than ivory.

**Rotation.** `@keyframes ornament-turn`, 18s linear infinite on the mandala.
Slow on purpose: noticeable at the edge of vision, not enough to pull the eye
off the page. **No pause control is needed** — the existing
`prefers-reduced-motion` block sets `animation-iteration-count: 1 !important`
on everything, which ends an infinite animation after a single turn. That
block is load-bearing for this; do not narrow it to named animations.

Verified: `tsc` clean, `eslint` clean, 145 pages build, `check:corpus` PASS.
Rotation checked by driving `currentTime` (the pane freezes animation clocks
when hidden): 0° → 90° → 180° → 270° → 360° across 18s.

### 2026-09-20 — The header drops to three links; the site stops counting itself

**Header is now Explore / Events / About.** Stories and Experiences removed,
on top of Plan Your Trip earlier the same day. All three stay reachable:
Stories from the footer's "The district" column, Experiences from the hero's
scroll cue (it is a homepage anchor, never a page), Plan from the footer's
"Plan" heading. Search indexes all three.

**No more place totals in copy.** The site was advertising a number, and two
different ones: **101** (entries sourced from the department's 2024 list) and
**111** (the full corpus, including places added from photography). They
appeared side by side — `/stories` said "101 places" one paragraph above
"Browse all 111 places".

Both are a snapshot of one list. The department revises it and every figure on
the site is silently wrong. Replaced with open phrasing — "every tourist
place", "all tourist places", "every place" — in fourteen places: the Ask
Belagavi panel header, `common.allPlaces` (English and Kannada), the search
placeholder, the search index's district entry, the three "Browse all 111
places" links, `/explore`'s intro and meta description, `/plan`'s intro,
`/stories`, `how-to-reach` ("fifty of the 101" → "about half"), and the
assistant's own self-description.

The assistant is now told explicitly **not** to quote a total, and the count
is out of its system prompt and tool descriptions so it has nothing to parrot.

**Kept, deliberately:**
- **The filtered count.** "Showing 42 places" is feedback on the filter you
  just used and the only way to know it caught anything. The *unfiltered*
  state says "All tourist places" and quotes nothing.
- **Per-taluk counts** in Browse by taluk and on taluk pages. Those are
  navigation ("Gokak 13"), not a claim about the district's size.
- **"Thirteen taluks."** An administrative fact, not a snapshot.

Verified: `tsc` clean, `eslint` clean, 145 pages build, `check:corpus` PASS
(corpus untouched). Swept every prerendered page and the client chunks —
**zero** occurrences of a district-wide count remain, including in the RSC
payloads. Header ships `/`, `/explore`, `/events`, `/about` and nothing else.
Filter line reads "All tourist places" → "Showing 108 places" → "Showing 8
places" as expected.

### 2026-09-20 — Explore is usable on a phone; "Plan Your Trip" leaves the header

**Header.** "Plan Your Trip" is out of the nav. `/plan` would then have had
**zero** inbound internal links while still sitting in the sitemap, so the
footer's "Plan" heading is now a link to it. The homepage section and the
`/plan/*` footer list were already there; only the index was at risk.

**Explore on mobile.** Three problems, all density:

- **Thirteen taluk links wrapped to four lines.** Below `sm` they are now a
  native `<details>` disclosure — 46px collapsed, a two-column list of real
  links when open. Not a `<select>`: one that navigates on change is a WCAG
  3.2.2 (On Input) failure, and a "Go" button to fix that is worse than the
  problem. Zero JS, works before hydration.
  The desktop list and the mobile disclosure render the same array twice, so
  thirteen anchors appear twice in the HTML. There is no CSS that reliably
  forces a closed `<details>` open, so that is the price; duplicate same-page
  links to the same URLs cost nothing, and all 13 are in the static HTML.
- **"With photographs" / "Most visited" ate the control row.** Every control
  now carries an icon and shows its words only from `sm`; `aria-label` keeps
  the full wording at every size. The two "Show" pills collapsed into one
  camera toggle — "All places" was never a filter, it was the absence of one.
  Category numerals hidden below `sm` (decorative, and they cost width).
- **One card per row.** The grid is two columns below `sm`. The card loses its
  summary there — at ~157px the line is twenty characters and three lines of
  that is broken phrases, not a description — the title drops to 1.1875rem,
  and the taluk/visitors row stacks instead of colliding. `sizes` corrected
  from 92vw to 46vw in all three places that set it, or phones would have
  pulled images at twice the width they render.

Measured at 375×812: page height **76,517px → 22,351px, a 71% cut** — 94
screens of scroll down to 28.

Applied to every grid holding a `DestinationCard`, not just `/explore`:
`/explore/taluk/*`, `/heritage`, related-places on a detail page, and
`not-found`. Leaving those at one column would have shown a full-width card
with no summary.

Caught in review: hiding the pill labels left the buttons **17px wide**, under
the WCAG 2.5.8 24px minimum. `min-w-11` below `sm`; all three now 44×44.

Verified: `tsc` clean, `eslint` clean, 145 pages build, `check:corpus` PASS.
In the prerendered `/explore` markup: one grid, 111 cards, 13 taluk links,
`/plan` linked, no "Plan Your Trip". Filters, sort and the URL mirror all
still work (111 → 108 on photographs-only; `?photos=only&sort=visitors`).

### 2026-09-20 — Publication covers, and a second frame shape

**Covers.** The two publication cards were borrowing unrelated photographs
(`heritage`, `belagavi-city`). They now use cover mockups the client supplied:
`assets/publications/*.png` → `public/media/publications/*` via a new
`PUBLICATION_COVERS` group in the media pipeline. 2.5 MB PNG in, ~110 KB AVIF
out, three widths each.

Sources sit in `assets/` and are **committed**, unlike `photos/`. `photos/` is
gitignored because it is client-Drive material that can be fetched again;
these cannot be regenerated from anything, so losing them would be permanent.

⚠️ **These are AI-generated mockups showing an INVENTED cover for each real
government publication.** Neither resembles what the department actually
published, and small type in both is garbled — the second shows a map reading
"Konald Fort". They are decorative and the department has not approved them.
Raised with the client. The accurate replacement is page 1 of each PDF, which
is the real cover and is already linked from these same cards; that needs the
department's agreement. Same class of problem as `congress_well_park.jpg`,
which is excluded for being AI-generated — flagged the same way here.

**A second frame shape: `.clip-plate`.** The arch mask was doing every frame on
the site — eight places — and had begun to read as a default rather than a
choice, which is what the client said. The publications are the only landscape
frames on the page and the portrait arch had to be squashed flat to fit them,
so they were the right place to break the pattern.

`.clip-plate` is a chamfered cut-corner plate: the district's other built form
(the stone plinth), and a mounted-plate edge, which suits book covers.
Implemented as `clip-path: polygon()` with the cut in `rem`, **not** as an SVG
mask — a mask's viewBox stretches with its box, so one file gives a 45° chamfer
on one card and a lopsided one on the next. In `rem` it is 45° at any size and
scales with the reader's text-size setting. 1.75rem cut on phones, 2.75rem from
`sm`. Available to any section that wants off the arch; the arch keeps the
other seven.

Verified: `tsc` clean, `eslint` clean, `npm run verify` builds 145 pages, all
12 srcSet URLs resolve on disk, both covers present in the prerendered HTML,
`check:corpus` PASS.

### 2026-09-20 — Hero fits a phone: caption trimmed, masthead and caption unstacked

The hero's call to action was sitting on top of the slide caption on a phone.
It was not a text-length problem, it was a positioning one: the masthead was
centred in the full `100svh` frame while the caption was pinned to that frame's
bottom edge, two independently positioned blocks that collide once the box is
short enough. Measured at 375px wide: **49px of clearance at 812px tall, and
overlapping below about 720px** — which is an ordinary phone once the browser's
bars are showing.

- **Below `lg`, the masthead and caption now share one flex column.** They
  cannot overlap at any height. Clearance is now positive from 560px up
  (37px at 560, 163px at 812). From `lg` the caption goes back to
  `absolute bottom-0` and the masthead to the true centre of the frame —
  the intended composition, unchanged, and verified unchanged at 1440×900.
- **The slide description is hidden below `sm`.** The visitor's ask. The name
  plus "Explore this place" is the whole job of a caption; the description is
  on the page it links to, one tap away.
- **The pause control stays on mobile, but loses its ring.** It is now a bare
  glyph inline with the progress bar rather than a bordered circle over the
  photograph, at a 36×44 target (WCAG 2.5.8 wants 24×24). The visitor asked
  for it removed; it was not, because it is the site's only WCAG 2.2.2
  (Pause, Stop, Hide) control and the clips loop well past five seconds while
  the slides advance on their own. Deleting it on mobile would put the
  failure back on the platform most of this site's visitors use. Flagged to
  the visitor with the alternative — no video autoplay and no auto-advance on
  phones, which removes the *motion* rather than the control.

Verified: `tsc --noEmit` clean, `eslint` clean, `npm run verify` builds,
`check:corpus` PASS.

### 2026-09-20 — Kannada toggle ships; the official Kannada text does not

The `EN / ಕನ್ನಡ` toggle is back and works. It switches the **interface** —
nav, footer, skip link, menu labels — persists the choice, syncs it across
tabs, and sets `<html lang>` so a screen reader announces Kannada as
Kannada rather than mispronouncing it as English.

**A recommendation of mine that turned out wrong, and how.** Asked to use
Google Translate, I argued against it and recommended extracting the
department's official Kannada PDF instead: authoritative text beats a
machine guess, and it is free. I verified the file was real text (not a
scan) with the same 101-row structure. **I did not verify the characters
were correct.** That was the check that mattered.

They are not. The font's character mapping is broken:

| Extracted | Should be |
|---|---|
| `ಕಪಿಲೆೀಶವ ರ` | ಕಪಿಲೇಶ್ವರ |
| `ದೀವಸ್ವಥ ನ` | ದೇವಸ್ಥಾನ |
| `ಮ್ಯಯ ಸಿಯಂ` | ಮ್ಯೂಸಿಯಂ |
| `ರಂರ್ಮAಟ್ಪ್ದ` | ರಂಗಮಂಟಪದ (a stray **Latin A** inside a Kannada word) |

Measured across four pages: 83 words split by spurious spaces, 62 doubled
vowel signs, 27 orphaned matras, 19 spaces after a virama. The spaces are
repairable heuristically; **the wrong codepoints are not** — that
information is gone. Publishing it would put visibly misspelled Kannada on
a Karnataka government site, which is worse than English.

**So:** destination text stays English, and the footer says so **in
Kannada** when Kannada is selected rather than letting a reader discover
it. `/about` now asks the department for the source document the PDF was
built from — that is the only route to correct authoritative Kannada.

**Architecture: client-side, NOT `/kn` routes** — a reversal of what was
agreed, for a reason that only appeared afterwards. Route-based i18n is
correct when there is translated *content*; prerendering 145 Kannada URLs
whose body text is English would publish near-duplicate pages and tell
search engines a Kannada site exists when it does not. All 145 pages stay
static. The plumbing moves to routes the day real content arrives.

`useSyncExternalStore` rather than useState + useEffect: localStorage is an
external store, it reads the real value during hydration so there is no
flash of the wrong language, and subscribing to `storage` syncs the choice
across tabs.

**Also recorded honestly:** the interface translations were written
**without a Kannada speaker**. They are standard terms and more likely
right than wrong, but that is not the standard for a state government site
in the state's own language. `/about` asks for a native review.

Google Cloud Translation was checked and is **not enabled** on the key
(403), and remains declined for official text regardless.

### 2026-09-20 — pushed to GitHub

Remote: `git@github.com:LazyWiz007/belgaum-toursim-pop.git` (**private**).
`main` now carries everything; the `pre-launch-hardening` branch was
fast-forwarded into it before pushing.

**101 MB pushed, ~11.3 GB left behind**, all of it correctly ignored:

| | |
|---|---|
| `bmgtrsm ALL videos/` | 9.3 GB (earlier notes said 1.9 GB — that was wrong) |
| `photos/` | 1.1 GB |
| `node_modules/` | 496 MB |
| `.next-verify/` | 303 MB |
| `.next/` | 92 MB |

Of the 101 MB, half is `public/media/video` — the five hero clips at two
widths. Those are already the **compressed** output (CRF 30/31, `preset
slow`, 20 s each, 1.2–3.4 Mbps); the 9.3 GB of 4K source never goes near
git. Largest tracked file is 9 MB, well inside GitHub's 100 MB per-file
hard block and its 50 MB warning.

Considered and declined: re-encoding at CRF ~34 (~20 MB saving, but a real
quality cut to the site's centrepiece), and keeping video out of git
entirely (~50 MB repo, but a clone could not then render the hero without
the 9.3 GB of sources). Decided before the first push deliberately — git
history is append-only, so re-encoding later would leave the repo carrying
both versions forever.

Checked before pushing: no `.env` file other than `.env.example` has ever
been committed, and no key-shaped string appears anywhere in the history.

### 2026-09-20 — the department's publications, and three answers they carried

Added a **"Read the district"** section to the homepage (after Events)
carrying the department's two publications: the **2025 Coffee Table Book**
and the **Complete Guide to Belagavi Tourism**. Both open on the
department's own Google Drive — linked, not mirrored, so a corrected
edition replaces itself without anyone touching this repo. Verified both
are publicly viewable. Also linked from the footer.

**Third source adopted: `belagavitourism.com`**, the District Administration
and Tourism Department's own site. Recorded in `content/publications.ts`.
Facts re-expressed rather than copied, same rule as karnatakatourism.org.

**Scraping it closed three open questions:**

1. **The department has published eleven route circuits** — single days
   through Gokak, Khanapur, Kittur, Saundatti and Ramdurg, two- and
   three-day runs, themed circuits. They are in the Complete Guide.
   `/plan/itineraries` had been *asking the department whether it had any*.
   That page now points at them rather than asking, which it had to: the
   question was answered and the page was stating otherwise.
2. **A Belagavi DISTRICT tourism office contact** — Deputy Director,
   Suvarna Soudha, Halaga, with phone and email. `/about` was explicitly
   asking for this; the only contact we had was the statewide head office
   in Bengaluru. Now on `/about` and in the footer, question closed. The
   footer's own comment claimed we had no contact details — corrected.
3. **A "government-verified accommodations" list** by segment, which is
   most of what `/plan/where-to-stay` is still asking for. **Not yet
   used** — it is a bigger content addition and wants its own pass.

Verified: `tsc` clean, `lint` 0, 145 pages build, both Drive links HTTP 200
and public, external links carry `rel="noopener noreferrer"` and announce
themselves to screen readers.

### 2026-09-20 — Google APIs live; coordinates 42 → 89; three real bugs

All three Google APIs are now enabled. Getting value out of them took four
fixes, three of them bugs that had been sitting in the code unexercised.

**Grounding Lite was never going to work.** Three faults, each hiding the next:
1. The API key header was sent twice — `X-Goog-Api-Key` and `x-goog-api-key`,
   on the reasoning that one spelling would be ignored. HTTP header names are
   case-insensitive, so those are the same header, and fetch joins duplicates
   into `key, key`. Google rejected every call with 400 "API key not valid".
   Proved it: two headers 400, one header 200.
2. The location-bias field was `radius`; the tool's schema says
   `radiusMeters`. Latent — it only fired when a visitor shared a location,
   and none ever had.
3. No bias was sent without a location, and unbiased Google answers from
   anywhere: restaurants "near Kittur Fort" came back in Whitefield,
   Bengaluru. Now always biased to the district (centre, no radius — the
   schema caps a bias circle at 50 km, which cannot cover a 110 km district).

Attribution was also never displayed, which Google's terms require: the
collector only accepted strings and Grounding Lite returns an object per
place. A provenance line is now always emitted when Google answered.

**Geocoding: 42 → 89 usable coordinates.** The naive swap from OSM made it
*worse* (42 → 29) and took two fixes:
- **The queries were backwards for Google.** Nominatim wants maximum context;
  Google wants less. Naming the taluk makes it latch onto the taluk town —
  "Alakanur, Raibag taluk, Belagavi district" resolves to **Raibag**, while
  "Alakanur, Belagavi, Karnataka" finds the village. Measured 7 for 7 across
  villages. Query order is now provider-aware.
- **`APPROXIMATE` was read as failure.** For an Indian village it is the
  normal precision — a village is an area, never ROOFTOP. That single
  assumption marked 77 of 101 unusable. Confidence now turns on the question
  that matters: does this point coincide with the taluk town's own geocode?

Added a safety rule: a geocode that grossly over-shoots the department's own
stated distance ("about 10 km from Chikkodi", measured 63.7 km) is downgraded
— that is the failure that sends someone to a same-named village elsewhere.
Caught `parate`, `sonnatti`, `yamanakamaradi`.

Final: 22 high, 67 medium, 12 taluk-only. **Directions buttons 42 → 89
pages**, Nearby likewise. Verified none of the 12 taluk-only pages offers
Directions or publishes `geo`. Distance flags fell from dozens to 8, mostly
artefacts of a place sharing a name with its reference point.

**Risk accepted by the user (2026-09-20):** the Maps API key was pasted into
a chat transcript in plain text and the user declined to rotate it. It is
restricted to 55 APIs rather than the three this project uses. Most of those
55 (BigQuery, Cloud SQL, Storage) do not accept API-key auth, so the real
exposure is the Maps SKUs — but Grounding Lite bills at $32/1,000 after 5,000
free. **No Cloud-side daily quota is set.** This is the department's billing
account. Rotating the key and restricting it to Geocoding + Routes + Maps
Tools remains outstanding.

Note: Maps Platform terms allow storing geocoded coordinates for **30 days**,
so `npm run geocode` needs re-running monthly.

### 2026-09-20 — pre-launch hardening, and a regression it exposed

**The project is now under version control.** It was not, at 145 pages and
months of decisions. Two commits: a baseline import, then this pass on a
`pre-launch-hardening` branch. `photos/` (1.1 GB) and the video source folder
are ignored and live on the client's Drive; `public/media` **is** committed
because a clone cannot regenerate it without them. git-lfs is the follow-up.

**A regression I introduced and then mis-verified.** `/explore` and the taluk
pages were shipping an **empty grid in production**. `ExploreFilters` needs
`useSearchParams()`, which forces a Suspense boundary, and a production build
prerenders the *fallback* inside one — so all 111 cards existed only after
hydration. My original check ("111 `<li data-place>` in the static HTML") was
run against the **dev** server, which renders Suspense eagerly and hides this
completely. Fixed by rendering the grid outside the boundary and having the
filter find it by id. Verified against a real production server this time:
111 cards, 108 images. **Lesson: verify SSR/streaming claims against
`next start`, never `next dev`.**

Cost: `/explore` went 30 KB → 88 KB gzipped. The 30 KB was an empty
placeholder, so that is the honest price of the page working without JS.

**WCAG 2.2.2, which `globals.css` had claimed was handled and was not.** The
hero video called `play()` unconditionally on a `loop`, with no pause control
and no reduced-motion check. Added a real pause button, and the clip now
honours `prefers-reduced-motion`. An explicit pause is held separately from
the incidental hover/hidden-tab pause — folding them together meant moving
the mouse away restarted something the visitor had chosen to stop.

**Other accessibility:** skip-to-content link (there was none); focus ring
restored on both card types, which had `focus-visible:outline-none` with an
`aria-hidden` substitute; the 100 department photographs now carry `alt=""`
— they shared one generated string, so a screen reader heard the place name
from the card label and again from the image.

**Deployment safety.** A production build now **fails** without
`NEXT_PUBLIC_SITE_URL`. Every canonical, OG image and all 140 sitemap entries
would otherwise point at localhost while the site still looked fine. Note the
sitemap is baked at **build** time, so the deploy must set it then. Security
headers added, with `geolocation=(self)` preserved — locking it down would
have broken "Use my location" with no error anywhere.

**`/api/mcp` had no rate limit at all** — public, `force-dynamic`, 60s
ceiling, walking 111 destinations per request. Now limited with its own
bucket and a much looser ceiling than chat, since it costs bandwidth rather
than tokens. Verified: 120 through, then 429 with `retry-after`, and
`/api/chat` unaffected.

**`npm run lint` did nothing** — no ESLint config, no dependency, and
`next lint` would have hung waiting for input in CI. Now `eslint .` against
the flat config, exiting 0. Fixing what it found turned up a genuine bug: a
ref mutated during render in `AskBelagavi`. `useReducedMotion` moved to
`useSyncExternalStore`, which is the correct API and removes a first-paint
correction.

**Cleanup:** dropped the Noto Sans Kannada webfont (three weights, every
page, zero glyphs — returns with Kannada content); removed two orphaned media
assets and one unused export; corrected stale comments and counts.

**Also fixed the cause of my own litter:** `pdftohtml` derives its image
output path from the *input* path, so setting `cwd` alone did not stop it
dropping 109 JPEGs in the project root — the PDF has to be symlinked into the
scratch directory. The 109 are gone and a `.gitignore` rule catches a stray
run.

Verified: `tsc` clean, `lint` exits 0, `check:corpus` PASS, 145 pages build,
all 140 sitemap URLs 200, security headers present, pause control and skip
link exercised with real key presses.

**Still open:** shared-store rate limiting for `/api/chat` (needs a hosting
decision), Kannada, CI, CSP, real alt-text copy, and the department brief.

### 2026-09-20 — masthead wordmark shadow removed

The `textShadow` that keeps the nav legible over the hero was set on the
`<nav>` element, so it **inherited** into the masthead and put a dark halo
behind dark green type on the wordmark's own light plate. `Masthead.tsx` has
always documented "no shadow"; it simply could not escape its parent.

Moved the shadow off the container and onto the two things that are actually
bare text over photography — the link row and the utilities. Verified:
wordmark and tagline compute `text-shadow: none`, nav links keep theirs.

### 2026-09-20 — the PDF had photographs all along: 20 → 108 illustrated

**My error, caught by the user.** The official PDF's table has six columns.
`scripts/extract-destinations.mjs` reads five. The sixth is headed
`ಛಾಯಾಚಿತ್ರ (Photographs)` and holds **109 embedded images**, roughly one per
place. I ran `pdftotext` against that file for months and never once checked
it for images, and meanwhile built an entire typeset-plaque design around a
scarcity that was not real.

**`scripts/extract-pdf-photos.mjs`** (`npm run photos`) now pulls them out.

**Mapping is by name, not position.** Images are *not* 1:1 with rows — seven
of thirty pages disagree, because some places carry two photographs and some
rows straddle a page break. Assigning the Nth image to the Nth row would
slide out of alignment and caption the wrong temple, which is worse than no
photograph at all. Instead each image is matched to the row band containing
its vertical centre (via `pdftohtml -xml`, which gives image coordinates),
and that row is then **identified by reading its Tourist Place cell** and
slugifying it exactly as the text extractor does. Geometry finds the row;
the name proves it.

Result: **101 rows found — exactly the known row count — 101 identified,
100 of 101 destinations matched, 108 images written.**

**Verified against an independent source.** The PDF's `st-marys-church`
photograph is unmistakably the same building as the one curated by hand from
`photos/Church/` earlier the same day, shot from the other side. Also
spot-checked `gokak-falls` (waterfall with the hanging bridge) and
`kamal-basadi` (matches the raw page-1 row-1 image).

**Coverage: 20 → 108 of 111.** Every taluk that had zero photographs is now
complete. The three remaining are honest gaps: `krishnapur` (page 17 has
three images for four rows — the department simply did not include one),
plus `sri-kshetra` and `western-ghats`, which exist only as hero footage.

**Cards only, by decision.** These are thumbnails — 225–735px, averaging
~500, and *none* reaches 1280. They are fine on a card and would look poor
stretched across a full-bleed hero, so `Destination` gained a separate
`officialPhoto` field and a `cardImage()` helper. `DestinationHero` still
reads `media` alone, so a destination needs high-resolution photography of
its own before it gets a photographic banner; otherwise the plaque stands.
The plaque design was not wasted — it still carries three destinations and
every future gap.

**Zero corpus change.** `officialPhoto` is not rendered into the prompt, and
`check:corpus` still passes against the original golden hash.

**A third-party watermark is baked into at least one departmental
photograph** — `athani` carries `www.Roaring-India.com`. The department did
not shoot everything in its own list. This materially sharpens the
photography-rights open question: it is no longer only "may we use the
client's photos", it is "did the client have the right to these".

Also corrected: `/explore`, both taluk pages and `/about` were all counting
only high-resolution photography and would have under-reported by 88.

Verified: 145 pages build, `tsc` clean, `check:corpus` PASS, Athani taluk
renders five photographs where the user's screenshot showed four plaques.

### 2026-09-20 — a second source: karnatakatourism.org, and a real About page

Read the department's own Belagavi pages
(`karnatakatourism.org/en/destinations/belagavi`, plus About Us and the
Kittur Utsava page) and used them to fill `/about` — which until now could
only describe the site's provenance, because the 2024 PDF is a table of
visitor counts and contains no narrative about the district at all.

**New source recorded in `content/about.ts`.** Facts are re-expressed in our
own words rather than pasted: their marketing voice is not this site's, and
republishing another site's prose wholesale needs sign-off even when the
publisher is the same client.

**What it gave us:**
- Belagavi was **Venugrama / Velugrama** — "bamboo village", for the *venu*
  that grew here. Among Karnataka's oldest cities, largest by area, recorded
  antiquity to the **2nd century AD**.
- A **zone of cultural transition** between Karnataka, Maharashtra and Goa.
- Rani Chennamma's 1824 revolt; the **39th Congress session, December 1924**,
  the only one Gandhi presided over; the **Congress Well** that watered the
  delegates.
- **Visvesvaraya Technological University** is based here.
- **Department contact details** — head office, phone and email. `/about`
  had been explicitly asking for these; it now publishes them and asks only
  for a *Belagavi district* office, which their site does not list.
- **Transport**: Belagavi Airport (IXG) at Sambra 10–12 km out; Belagavi
  (BGM) on the South Western Railway; highways to Bengaluru, Pune, Goa,
  Hubballi. Fed into `/plan/how-to-reach` and `/plan/getting-around`, which
  now show facts instead of only asking for them.

**Two conflicts on their own site, both surfaced rather than resolved:**
- **Best time to visit** — their Belagavi page says November to February,
  the practical-advice panel on the same page says October to March.
  `/plan/best-time` prints both, attributed, and notes the overlap is the
  safe answer. Picking one would invent a certainty the source lacks.
- **Kittur Utsava** — their event calendar lists **22–24 October 2026**;
  their Kittur Utsava page says "around 23 to 25 October" and adds that the
  schedule is announced locally. `content/events.ts` shows the calendar date
  and flags the disagreement.

**Photography.** Added two images from `photos/`:
- `st-marys-church` — **this is one of the department's 101**, so a real
  destination moved from plaque to photograph. Pictured count 19 → 20.
- `belagavi-city` (City Ankonde) — the full-bleed band on `/about`.

**An AI-generated image is sitting in the repo root.** `congress_well_park.jpg`
is not a photograph: its signage reads "HISTOBIC CONGRESS WELL - 1SU4
SESSION" and the Kannada is malformed — generative artefacts. It was the
obvious illustration for the 1924 Congress story and I did not use it.
`chennamma_circle.jpg` and `safa_masjid.jpg` were checked and **are** real.
The other loose root images are unaudited. Nothing from `photos/` showed
this problem.

Also noted: `photos/V park` is a **commercial trampoline park**, not a civic
garden — not suitable for a government heritage page without a policy on
listing private venues.

**The corpus guard earned itself.** Wiring St Mary's Church initially also
overrode its `category` and `summary`, which are in the cached prompt —
`check:corpus` failed with the new hash. Rather than accept the churn, the
`CURATED` overlay's fields are now **all optional**, so an entry supplying
only `media` changes nothing the model reads. Corpus is byte-identical to
before (55,726 chars, same hash). **Curating photography is now free;
only rewriting the department's words has a price.**

Also fixed: `/about`'s stat list had an sr-only `<dt>` duplicating a visible
label, so screen readers heard each figure's label twice. Now a proper
`<dt>`/`<dd>` pair with `flex-col-reverse`.

Verified: 145 pages build, `tsc` clean, `check:corpus` PASS against the
original golden hash, all new routes 200, both seasons render on
`/plan/best-time`.

### 2026-09-20 — every link resolves: detail pages, content pages, chrome, SEO

Completed P2–P6 of the approved plan. **The site went from 1 page and 16 dead
links to 140 pages and none.**

**P2 — destination and taluk pages.** 111 destination pages + 13 taluk pages
+ a taluk index, all statically generated, 687 B of page JS each. Each page
carries the department's description as its editorial hero, the "about N km
from X" fact hoisted from that description (50 of 101 match), visitor rank
within the district, nearby places where measurable, and the rest of its
taluk. `AskAbout` is the only client JS on the page.

**The three coordinate states are enforced and verified.** A "Directions"
button that delivers someone to a taluk town 18 km from the place is the
worst thing this site could do, so:
- 42 real points → Directions + Open in Maps + `geo` in JSON-LD
- 44 taluk-only → **no Directions, no `geo`**, a Maps *search* instead, and a
  sentence saying we hold a point for the town and not the place
- 25 with no coordinate → same, worded for the absent case

Verified across **all 44 taluk-only pages: zero violations**, and `geo`
appears on exactly 42 pages — matching the rankable count exactly.

**P3 — content pages.** `/plan` + 5 + the weekend itinerary, `/heritage`,
`/events` + 2, `/stories`, `/about`. Each shows only sourced facts and a
`ToBeConfirmed` block listing precisely what was asked of the department, so
the block doubles as the brief. `/heritage` reuses the already-provenanced
`HERITAGE` object; `/about` computes every figure from the data so none can
drift. **No contact details were invented anywhere** — `/about` asks for them
in the open instead.

**P4 — chrome.** `Footer` (its real job: 13 taluk links on every page),
`not-found.tsx` inheriting nav and footer and showing the three busiest
places, and it also catches unknown `/explore/<slug>` via
`dynamicParams = false`.

**P5 — SEO.** `metadataBase` + title template, per-route `generateMetadata`,
canonicals, `TouristAttraction` JSON-LD, `sitemap.ts` (no `lastModified` —
the clock would churn it every build), `robots.ts` disallowing `/api/`.

**Two bugs found by reading rendered output rather than trusting the code:**
- **"2003K VISITORS"** on Chinchali — `Math.round(n/1000)` breaks past a
  lakh, and Chinchali is in the Temples carousel, so this was live on the
  homepage. New `lib/format.ts` uses the same Indian units as the full
  figures: `51K`, `1.9 lakh`, `20 lakh`, `2.6 crore`.
- The two Ramateerthas still collided in `<title>` because the photo-only one
  has `taluk: null` and fell back to a bare name. Now falls back to the
  district. **All 112 titles verified unique.**

Also corrected: I read `.next-verify/…/explore.html` as rendered markup when
it is the RSC flight payload, which made `data-photo` and `<picture>` look
absent. The *served* HTML has 111 `<li data-place>`, 19 `<picture>` and 111
headings — the no-JS claim holds.

**Verified end to end:**
- Crawl from 10 seeds: 105 URLs, 103×200 and exactly the 2 deliberate 404
  probes. **Zero unintentional dead links.**
- All **140 sitemap URLs return 200**, no duplicates.
- **The assistant survives navigation** — typed a marker into Ask Belagavi on
  `/explore`, clicked through to `/explore/adi`, marker still there. This was
  the whole justification for moving it into the layout, now proven.
- Footer: 13 taluk links, 5 plan links, **0 invented contact details**.
- `npx tsc --noEmit` clean, `npm run verify` builds 140 pages,
  `npm run check:corpus` passes against the golden hash.

**Not done, and still needed:** `GOOGLE_MAPS_API_KEY` (would shrink the 44
taluk-only coordinates, the biggest remaining quality gap); photography
rights, which now matter more because 19 images are in Open Graph cards that
third parties cache; Kannada; Lighthouse pass.

### 2026-09-19 — /explore built: the other 92 destinations become visible

The site showed 19 destinations; the assistant knew 111. Every fact for the
other 92 was already in `content/destinations.generated.ts` with nowhere to
render, and all 16 internal links on the homepage were 404s. Approved plan:
`~/.claude/plans/i-like-what-is-linked-stallman.md`.

**P0 — data layer (no visible change).**
- **One `officialCategory` was corrupt and `trim()` does not fix it.**
  `post-office-museum-…` held `"Heritage \uF0B7 \uF0B7 \uF0B7"` — three
  U+F0B7 Symbol-font bullets from the PDF's private-use area. Verified
  `.trim()` returns it unchanged. `cleanOfficialCategory()` strips
  `[\uE000-\uF8FF]`, applied in `fromOfficial()` so website, corpus and MCP
  all get the fix at once.
- `byCategory` → **`picturedByCategory`**. It drops 92 of 111; a function
  with the plain name sitting beside `allByCategory` would get called by
  mistake within a month. Return type deliberately NOT widened.
- Added `allByCategory`, `byTaluk`, `withPhotography`, `talukSlug`/
  `talukFromSlug`; new `lib/relations.ts` and `lib/og.ts`; `MOTIF_CYCLE`
  lifted into `Pattern.tsx`; `NEXT_PUBLIC_SITE_URL` in `.env.example`.
- **`scripts/check-corpus.mts` now asserts a golden hash.** It only tested
  determinism across five runs in one process, which by construction cannot
  catch a commit that changes the bytes — the failure that costs every
  visitor a cold cache. Corpus went 55,732 → 55,726 chars; new hash recorded.
- `lib/geo.ts` and `lib/relations.ts` use relative imports so they run under
  bare node, matching `lib/corpus.ts`.

**P1 — `/explore`.** All 111 destinations, statically rendered, 2.25 kB of
page JS and 30 kB gzipped HTML (my plan estimated 12 kB — it was optimistic;
the RSC payload duplicates the markup. Homepage is 20 kB for 7 cards, so this
is in proportion).

- **The plaque.** 92 of 111 is the majority, so the photo-less treatment is
  the design, not a fallback. Every cell is the same `mask-arch` 3:4 box —
  photographs fill it with light, plaques with ink. Ground by category, every
  third reversed to break up the 76-strong temples run.
- **Taluk is the browse axis**, not category: the department classifies 62%
  of the district as Heritage/Religious, so the four site categories split
  76/17/14/4 and a category-first filter looks broken.
- Filtering walks the server-rendered `<li>`s by ref setting `hidden` and
  `order`. No destination data crosses into the client bundle, all 111 are in
  the static HTML for crawlers and no-JS, and the URL round-trips.
- Nav rewired to real routes; **the dead `EN / ಕನ್ನಡ` button removed** — on a
  government site a language control that does nothing promises a Kannada
  site that does not exist. Font stack stays loaded.
- **`Nav` and `AskBelagavi` moved into `app/layout.tsx`.** Not for prefetch:
  the App Router keeps a layout mounted across navigation, so a conversation
  in progress survives a click through to another page.

**Three things found by measuring rather than trusting the screen:**
- The plaque's classification label was clipped by the arch's curve
  ("…GE / RELIGIOUS"). The arch narrows sharply at the top; everything moved
  into the lower inscription block.
- The reversed plaque's 1px hairline rendered as a rectangle, not an arch —
  masking a border is unreliable. Replaced with a `sandstone/15` ground, which
  gives the arch silhouette for free and keeps cards borderless by rule.
- A filtered URL appeared not to apply on load. The code was correct; the dev
  server was serving a webpack chunk compiled before the rename, from a cache
  corrupted when `.next` was deleted under a running server. Cleared and
  restarted — filter and sort now apply on first paint.

Verified: `npx tsc --noEmit` clean, `npm run verify` builds, `npm run
check:corpus` passes. 111 cells (19 photographs, 92 plaques) present in the
static HTML; 13 taluk links; 111 detail links; filter/sort/search and the
guaranteed-empty state all behave; no horizontal overflow at 375.

Still dead until P2/P3: `/explore/<slug>`, `/plan/*`, `/events/*`, `/stories`,
`/heritage`, `/about`.

### 2026-09-19 — Top Experiences rebuilt: alignment, edge fades, quick view

User rejected the section as built: *"I did not like how this section has
been done… Make good carousels, and when we have that particular section, it
can be popped out… On the sides, maybe we can add some white gradient so it
would look like it's coming from the clouds, and we don't have empty spaces
when the cards are less."*

**The real defect was alignment, and it was measurable.** At 1900px the
heading began at x=182 (container inset) while the first card began at x=32
(full-bleed track) — a **150px misalignment**. That is what made the section
read as unconsidered. The track's left padding is now *measured* off a
zero-width probe sitting at the container's content edge, not computed from
`100vw`, because `100vw` includes the scrollbar and the container's inset
does not. Verified: heading and first card both at 182px, and the last card
now stops exactly on the container's right edge (1718px).

**Cards resize to the category.** A fixed 24% basis suited Historic Places
(7 cards) and left half a screen of empty ivory on the 4-card categories.
`widthFor(count)` picks narrow / mid / wide, so all four categories now
overflow and none has dead space. Verified per category at 1900px.

**Edge fades** — ivory→transparent overlays on both sides of the track,
each shown only when there is more to see in that direction. This is the
"coming from the clouds" ask.

**Cards now open instead of dead-linking.** Every card pointed at
`/explore/<slug>`, which does not exist — 111 dead links. The card is now a
button opening `QuickView`: the department's description verbatim, the 2024
visitor count, Directions where coordinates are good enough, and **"Ask about
this place"**, which hands the place to Ask Belagavi via `lib/ask-bus`. That
last button is the point — it turns browsing into planning without retyping.
This is the interpretation of "popped out"; confirm it is what was meant.

**Two diagnoses I got wrong and corrected by measuring:**
- Concluded `snap-mandatory` was pinning the track at scrollLeft 0. It was
  not — the Browser pane was not compositing frames, so smooth-scroll
  animations and `scroll` events were frozen. Both `mandatory` and
  `proximity` reach the end identically; `snap-mandatory` was kept.
- Read the mobile sheet as transparent from a screenshot. Computed styles
  showed opaque ivory at the right size — the screenshot caught the
  transition mid-flight.

**Accessibility:** the modal traps Tab (verified with real key presses:
Close → Ask about this place → Close, shift+Tab reverses, focus never leaves
the panel), closes on Escape, restores body scroll, and is `inert` when shut.
Reduced motion is already handled globally in `globals.css`.

`npx tsc --noEmit` clean; `npm run verify` builds (homepage 37.4 kB /
140 kB First Load JS).

### 2026-09-19 — location-aware itineraries, Google Maps, tool loop

**Ask Belagavi is live.** With `ANTHROPIC_API_KEY` set, verified against the
real model: it answers from the corpus, refuses dates and fees it does not
have, places Hampi outside the district, and plans inside a stated time
budget including the return journey.

**Measured, not assumed:** `cache_read=25146` on every request after the
first, with only **~91 uncached input tokens** per question. The cache also
**survives tool calls** — `toolCalls=2, cache_read=25146` — which was the
check that mattered, because Google content entering the cached prefix would
be both a cost bug and a terms breach.

#### Coordinates

`npm run geocode` (`scripts/geocode-destinations.mjs`) — Google Geocoding when
a key is present, OpenStreetMap otherwise. District bounding box is the hard
check; the distances 69 of 101 descriptions already state are a soft flag.
`source: "manual"` entries are never overwritten.

**OSM performed badly, and the numbers matter:** 86 of 101 resolved, but only
6 high-confidence and **44 landed on the taluk town centre** — which is not
the place. Those are excluded from distance ranking entirely, because a
"nearest" list built on town centres would confidently send someone to the
wrong village. **Only 42 of 111 destinations are currently rankable.** A
Google key should fix most of that.

#### Google Maps — and the terms that shaped the code

Verified today: Geocoding 10,000 free/month then $5/1,000; Routes the same;
**Places $32/1,000 after 5,000 free** — the SKU that can run up a bill.

Two corrections to the initial assumption:
- **Maps Grounding Lite** (`mapstools.googleapis.com`) is Google's product for
  grounding an LLM, and is MCP-native. It gives places, weather and routes.
- **It does NOT include live traffic.** Traffic-aware times need the Routes
  API separately (`routingPreference: TRAFFIC_AWARE`).

Terms with architectural consequences:
- *"Google Maps Content is not cached by, stored by, or used to improve the
  LLM."* Google results therefore arrive as tool results in `messages` and
  **must never carry `cache_control`**. Nothing persists them.
- **Attribution is mandatory** — appended to any reply that used Google data.
- **Our MCP server does not proxy Google content**, only our own 101.
  Redistributing it is not permitted.

#### Architecture

`/api/chat` is now a **tool loop** (`client.beta.messages.toolRunner`, streaming)
with three static tools — `find_places_nearby`, `get_travel_time`,
`get_weather`. The tool list must stay static: the cache prefix renders
`tools` → `system` → `messages`, so a varying tool list would stop the corpus
caching.

The cost control is the tool *descriptions*: they state that the 101
destinations need no lookup. Verified — an ordinary question logs
`toolCalls=0`.

Location arrives in the request body and becomes a **third system block after
the cached corpus**, never before.

#### Client

- `UseMyLocation` — consent on tap only, never on load; coordinates rounded to
  ~100 m; component state only, no storage; denial falls back to "which town
  are you in".
- `RichText` — renders markdown links as anchors, **allowlisted to
  google.com/maps and our own paths**. An assistant that can emit arbitrary
  clickable links on a government site is an open redirect with extra steps.
- Mobile: full-height sheet (verified 812 = 812 at 375×812), 44×44 tap
  targets, `enterKeyHint`.

#### Fixed in review

Text from consecutive tool turns ran together — "…laying out the day.Five
hours from where you are". Now separated, and the prompt tells the model not
to narrate that it is about to use a tool.

**Blocked on the Google key:** real traffic times, live restaurant lookup, and
a Google-quality geocode pass.

### 2026-09-19 — AI backend + public MCP server + all 101 destinations

**The content model went from 22 destinations (13 sourced) to 111 (101 official).**
The department's PDF is 30 pages and lists 101 places across 13 taluks; we had
been working from a fraction of it.

`npm run content` (`scripts/extract-destinations.mjs`) extracts them:

- Uses `pdftotext -bbox-layout` and clusters words by coordinate. Plain
  `-layout` was tried first and **shears the text** — column positions shift
  between pages, so fixed offsets splice the category through the description.
- Column boundaries come from **each page's own header line**. Taking the
  first matching word anywhere on the page silently dropped four rows: page 1's
  title contains "…List of **Tourist** Places…" at x≈324, which was picked up
  instead of the column heading at x≈132.
- Page headers are skipped explicitly. Left in, they append to whichever row
  spans the page break — which is how "Gokak Falls" became
  "Gokak Falls Tourist Place".
- **Asserts hard**: not 101 rows, or any empty name / sub-25-character
  description, and it exits non-zero. This file is what the assistant believes;
  a silent parse regression would teach it wrong things rather than break a build.

**Two content layers now.** `content/destinations.generated.ts` is the verbatim
official base, never hand-edited. `content/destinations.ts` is the editorial
overlay (hand-written summaries, media slugs, site categories) keyed by
**official** slug, plus ten photo-only entries the list does not cover. The
overlay mapping had to be worked out by hand — almost none of the old slugs
matched (`savadatti-fort` → `saundatti-fort`, `yellur-fort` →
`rajahamsagad-fort`, `shantigiri` → `kothali`, `chinchli` → `chinchali`).

Two deliberate non-mappings, found by checking rather than assuming:
`museum` maps to nothing — the department lists a **Post Office** Museum, but
our photography is of the District Museum, a different institution. And
`western-ghats` is not one entry; the listed sites *within* the Ghats are.

Corpus is now **~13,900 tokens** and still byte-deterministic.

#### The chat backend — `app/api/chat/route.ts`

`@anthropic-ai/sdk` (0.127.0) called directly, Node runtime, streaming plain
text. `claude-opus-5`, overridable by `BELAGAVI_CHAT_MODEL`.

The corpus goes in a **second** system block carrying
`cache_control: {type:"ephemeral", ttl:"1h"}` — instructions first, corpus
second, because caching is a prefix match and putting the volatile block ahead
of the stable one means the cache never hits. Usage is logged per request so
`cache_read_input_tokens` can be watched; **zero on a second question means the
cost model is wrong**.

Grounding rules are explicit in the prompt: answer only from the corpus; never
state opening hours, fees, contacts or festival dates (the source has none);
treat `sourced: false` entries as summary-only. A confident wrong answer sends
a real person on a long drive.

**Without a key the route returns 503** and `lib/chat-transport.ts` falls back
to canned replies, with the panel labelled "Preview — not yet connected".
Verified working.

#### Rate limiting — `lib/rate-limit.ts`

12 requests/minute per IP. **Ordering bug caught in testing:** the key check
came first, so an unconfigured deployment had no limit at all and the limiter
was untestable. Rate limiting now runs before everything — it is the cheapest
thing in the handler. Verified: 12 through, then 429 with `retry-after: 60`,
other IPs unaffected.

**Still in-memory.** On serverless the real limit is `12/min × instances`.
`/api/chat` spends money per request, so this needs Vercel KV or Upstash before
public traffic. `check()` is the whole interface, so that swap is one file.

#### Public MCP server — `app/api/mcp/route.ts`

`mcp-handler@2.2.0` + `@modelcontextprotocol/server@2.0.0` + `zod@4.6.5`.
Stateless Streamable HTTP, read-only, unauthenticated — it serves published
government data and makes no model calls, so it costs bandwidth only.

Chosen after checking npm rather than recalling: `@vercel/mcp-adapter` is stale
(Feb 2026), and the MCP SDK's own `StreamableHTTPServerTransport` is
Express-shaped so it does not fit a Next.js Route Handler. `mcp-handler` returns
a Web-standard `(Request) => Response`.

Four tools, all `readOnlyHint`, with `outputSchema` and `structuredContent`:
`belagavi_district_overview`, `belagavi_search_destinations`,
`belagavi_get_destination`, `belagavi_list_taluks`. Bad slugs return
suggestions rather than a bare error. `serverInfo` is set — the library
otherwise announces itself as "mcp-typescript server on vercel".

Eval set at `evals/belagavi-mcp.xml`: 12 questions, every answer computed from
the data, not written from memory.

#### Verified

101/101 rows extracted; corpus deterministic at ~13,900 tokens; typecheck and
production build clean; homepage unchanged (5 slides, 7 cards, 5 sections, no
horizontal scroll); MCP handshake, all four tools and the error path exercised
over HTTP; rate limiter confirmed; graceful degradation without a key confirmed.

**Not verified — blocked on the key:** a real model response, and the
cache-hit measurement. Those are the first things to check once
`ANTHROPIC_API_KEY` is in `.env.local`.

#### Known, not fixed

`npm audit` reports 3 vulnerabilities, all **pre-existing and build-time only**:
postcss (via Next) and sharp (via libvips). Fixing either means a breaking
major bump — Next 16 — which was not worth doing mid-feature. sharp runs only
in the offline media scripts; postcss only at build.

### 2026-09-19 — hero is video; five destinations newly sourced

**The hero now plays video instead of stills.** Five clips, per the user's
list: Saundatti Fort, Yellur Fort, Western Ghats, Shanthi Giri, Sri Kshetra.

The sources are 4K, 60–83 s, and **1.9 GB for the five**. `npm run media:video`
(`scripts/prepare-video.mjs`, needs `brew install ffmpeg`) cuts them to
**52 MB total**:

- **The first 10 s are dropped at encode time, not by seeking on playback.**
  Seeking would still download the skipped portion; trimming means the
  browser never fetches it.
- 20 s kept — a background loops, so beyond that is footage nobody reaches.
- Two widths (1920 / 1280), audio stripped, `+faststart`.
- A poster frame from the first kept frame, so a slide never shows black.

**Only the showing slide and the next one carry a `src`.** Five 1920px clips
mounted at once is ~34 MB of downloads nobody asked for. Inactive slides are
paused and rewound. The rendition is picked in JS on mount — `<source
media="...">` inside `<video>` is not reliably honoured, unlike in `<picture>`.

Slide dwell went 7 s → **11 s**; cutting away after seven made footage feel
like a flicker rather than a shot.

**Five destinations moved from unsourced to sourced.** Reading the rest of the
department's PDF (it runs to 30 pages) turned up:

| Was | Now |
|---|---|
| `halasi` — "confirm the site" | **Halasi**, Khanapur — Kadamba capital c. 500 AD, Goa Kadamba capital 980–1025; 91,462 visitors |
| `shabari-valley` — "confirm name" | **Shabari Kolla**, Ramdurg — from "Shabari Vana"; 87,343 visitors |
| `chinchli` — "likely Mayakka Devi" | **Chinchali**, Raibag — Sri Mayakka Devi Kshetra, an active Shakti Peetha, **20,03,095 visitors**: the district's second-busiest site after Saundatti Yellamma |
| `mudalkavi` — "confirm name" | **Mudakavi**, Ramdurg — ancient fort, 15 km from Ramdurg |
| (new) | **Sri Shantigiri Tirtha, Kothali**, Chikkodi — birthplace of Deshabhushan Maharaj, 21-ft marble Shantinath; 95,000 visitors |

`Destination.media` is now nullable, for places the assistant should know
about that have no still in the archive (`western-ghats`, `shantigiri`,
`sri-kshetra`). `byCategory()` filters them out of carousels and returns a
narrowed `PicturedDestination`. Corpus grew to ~2,554 tokens, still
deterministic.

`ExperienceTile.tsx` deleted — superseded by `ExperienceCard.tsx`.

**Still unresolved:** `sri-kshetra` — the footage is labelled only "SRI
KSHETRA", which prefixes many pilgrimage sites, and it is not identifiable in
the department's list. The slide runs with observational copy only.
`raamtheerth` also stays unsourced: the list names Ramateertha twice and says
there are **five** in the district, so which one the photography shows is
unknown.

**Deployment note:** `public/media/video/` is no longer gitignored — the hero
is broken without it. 52 MB in the repo is workable but a CDN would be better;
the files regenerate from the source drive with one command.

### 2026-09-19 — hero masthead + AI call to action + responsive pass

**Hero restructured around the assistant.** The centre of the frame now holds
only "Welcome to / **Belagavi**" (up to 8.5rem) and one primary action, "Ask AI
to plan itinerary". The photograph's caption went back to bottom-left, the
progress bars to bottom-right, the scroll cue to bottom-centre.

- **The CTA is wired, not decorative.** It fires a window event
  (`lib/ask-bus.ts`) that Ask Belagavi listens for; the panel opens with the
  question already asked and the reply streams. A context provider would have
  meant turning the page into a client component for one button.
- **Load animation:** the title's letters arrive one at a time, each
  unblurring as it settles (`hero-letter`), then the flourish and the button.
  Killed wholesale under `prefers-reduced-motion`.
- **The button is ivory, not turmeric.** The first version was a flat gold
  pill, which broke this file's own palette rule — turmeric is for hairlines
  and accents, never a fill behind a large area — and looked cheap for exactly
  that reason. Gold is now the ring, the mark and the arrow only.

**The masthead is a "nudge"** (`components/site/Masthead.tsx`): an ivory tab
hanging from the top edge, bottom corners rounded, with a **concave fillet on
each side** where it meets the bar, so it reads as grown out of the page
rather than pasted on. CSS has no inverse radius — each fillet is a small
ivory square with a quarter-disc masked out. It drops in with a slight
overshoot. **No shadow** — ivory on photography separates on its own, and a
shadow made it look like a floating sticker.

**Responsive pass.** Breakpoints verified at 375 / 768 / 1024 / 1440 / 1920:

- Masthead gets `shrink-0`; flex was squashing it from 400px to 215px once the
  link row appeared.
- The desktop link row moved from `lg` to **`xl`**. The full lockup (400px) plus
  utilities (215px) leaves ~380px at 1024 for a row needing ~550px — the links
  were overlapping each other. The hamburger covers everything below 1280.
- Language toggle hides below `sm` (it already exists in the mobile menu);
  the tagline hides below `sm`; the wordmark now shows at every size.
- Fillet radius steps down on small screens so it stays inside the gutter
  instead of clipping at the viewport edge.
- Under `max-height: 640px` (landscape phones) the hero caption hides — the
  centred masthead and the bottom caption were colliding.

Also: **Noto Sans Kannada** is now loaded, for the `ಕನ್ನಡ` in the nav.

**TODO:** the masthead tagline "Land of Living Stories" comes from the user's
reference layout, not from the department. Needs sign-off before launch.

### 2026-09-19 — nav legibility pass

The nav over the hero was hard to read and the logo looked pasted on. Fixed:

- **Scrim deepened and made taller** — 0.82 → 0 forest over 176px in four
  stops, rather than 0.45 black over 128px in two. Tinted forest so it belongs
  to the palette, and stopped in stages so there is no visible band edge.
- **Per-element text-shadow doubled** on the links and wordmark.
- **"Plan Your Trip" was wrapping onto three lines** at ~1080px. Links now
  `whitespace-nowrap`, gaps tightened, and the "Belagavi." wordmark hides
  between `lg` and `xl` — the official logo already carries the department's
  name, so the wordmark is what yields when space runs out.
- **Logo plate refined** — the gold ring read as fussy and the hard white edge
  made it look like a sticker. Now a soft, wide, warm shadow that seats it on
  the photograph, and a thin sandstone ring only in the solid nav state.
- Links up to 13px; hover underline to 2px.

The plate stays in both nav states. Fading it out on scroll made the lockup
jump, and against the ivory bar it costs nothing.

### 2026-09-19 (later still) — Plan Your Trip, Heritage, Events & Stories

Three sections added below Top Experiences, adapted from a reference layout the
user supplied. Where the reference and the brand disagreed, the brand won:

- **Full-bleed bands, not floating rounded cards.** The reference used rounded
  panels with shadows; the page reads as one continuous journey, so Plan Your
  Trip runs edge to edge and every card stays borderless.
- **Script accents are Cormorant italic, not a script face.** The reference has
  handwritten annotations ("Short trips, big stories"). Adding a third font for
  four short phrases would be a change to the design system, not a detail —
  Cormorant's italic already has the marginal, annotated quality. See
  `components/ornament/ScriptNote.tsx`.
- **The reference's "Belagavi Heritage Marathon 2026 — 27 SEP" is not real.**
  Replaced with the two events the department's own list actually names: Kittur
  Utsava and Kannada Rajyotsava. Neither has dates in the source, so the badge
  has two states — a real date, or "DATES TBC". Rajyotsava carries 1 November
  with a caveat that it is the statewide date. A wrong festival date sends
  someone on a long drive for nothing.
- **The temple line-drawing** in the reference became the district's own arch
  artboard at 7% — we have the department's patterns, so no need to invent one.

Heritage copy is fully sourced: Rattas, Kadambas, Yadavas, Hoysalas, Bahmani
Sultans, Adil Shahis, Marathas, the British (Kittur 1824, Congress 1924), and
the Chalukyan/Rashtrakuta/Dravidian styles at Saundatti — provenance for each is
in `content/plan.ts`.

New media: `plan-band` (Torgal), `heritage` (Degaon colonnade), `kittur-utsava`,
`rajyotsava`. The pipeline gained `bands` and `features` groups.

Fixed in review: the itinerary card's text was illegible over bright rock (same
failure as the hero — scrim strengthened and a text-shadow added); the script
note was first hidden behind the fixed nav, then collided with the last icon,
and now sits in the gap beside the heading.

Page is now 4334px at 1440×900. Production build 120 kB First Load JS.

**TODO carried forward:** the featured "Weekend in Belagavi" itinerary names real
places but its day-by-day routing is not sourced and the page does not exist.

### 2026-09-19 (later) — carousel, type weight, official logo

Three changes on the user's feedback:

1. **Top Experiences is now a carousel, not an infinite column.** The editorial
   collage scrolled down forever; it's now a horizontal snap-scroll track of
   arch-masked portrait cards with prev/next arrows beside the heading. Page
   height dropped from 5057px to ~2370px. The track breaks out of the padded
   container so cards run to the screen edge and read as continuing off-screen.
2. **Typography weight and size lifted across the whole page** — the first pass
   was too thin to read. Base body is now 400 weight / 17px (was 300 / 16px);
   `.label` is 12px/600 (was 11px/500); hero name 2.5–3.75rem medium (was
   1.75–2.75rem light); hero description 1.125rem medium; section heading up to
   4rem medium; card titles 1.65rem medium. **No `font-light` remains on the
   homepage.**
3. **Official Karnataka Tourism logo in the header**, emitted by the pipeline at
   1x/2x into `public/brand/`. It sits on an ivory plate over the hero — its
   "Department of Tourism" line is near-black and vanishes on dark photography,
   and the mark must not be recoloured or cropped. The plate fades out once the
   nav turns ivory.

Also: `npm run verify` builds into `.next-verify` so a production check can run
against a live dev server. Sharing `.next` between `next dev` and `next build`
killed the running dev server earlier with "Cannot find module './577.js'".

Arch mask re-proportioned again — to 3:4 portrait for the cards, and the crown
softened. At 3:4 the previous path came out as a spike; it now reads as a
temple arch, and a row of them as a colonnade.

Verified: carousel scrolls and arrows disable at the ends, hover fires (image
push, motif, turmeric rule, siblings to 50%), category switch resets the track,
no horizontal scroll at 1440×900 or 375×812, typecheck and production build clean.

### 2026-09-19 — homepage built
- Set up `CLAUDE.md` + `MEMORY.md`; inventoried source material.
- Agreed concept, palette, typography, stack (see Decision Log).
- Built the media pipeline; processed 21 images + 6 patterns from 1.1 GB of source.
- Extracted facts from the department's English PDF for 12 destinations.
- Built: `Nav`, `HeroCarousel` (+ slide/caption/progress/scroll cue),
  `TopExperiences` (+ category index, tiles), `AskBelagavi`, `Frame`, `Pattern`.
- **Verified in browser:** hero carousel advances and crossfades, progress tracks
  the dwell, nav transitions at the hero boundary, tile hover fires (image push,
  turmeric hairline, motif watermark, sibling dim to 55%), category switching
  rebuilds the collage, Ask Belagavi opens and streams a reply token by token.
- **Verified no horizontal scroll** at 1440×900 and 375×812 (`scrollWidth ===
  clientWidth`). Typecheck and `next build` both clean; 119 kB First Load JS.
- **`npm run check:corpus` passes** — `buildCorpus()` is byte-identical across
  runs and the whole corpus is **~2,000 tokens**.

**Fixed during the build** (all were wrong on the first attempt — worth remembering):
- Hero captions were illegible over bright daylight frames. The scrim was not the
  problem — 300-weight ivory at 75% opacity was. Body copy now runs at normal
  weight, 90% opacity, with a soft text-shadow.
- The arch mask rendered as a **cloud**: the SVG viewBox was portrait but stretched
  onto a 4:3 tile, and the cusped multifoil turned to mush. Now a 4:3 viewBox with
  a single broad ogee.
- The hover motif was clipped by the `overflow-hidden` the image zoom needs
  (it used negative offsets). Moved inside the frame bounds.
- 1px hairlines were sub-pixel and invisible; progress bars and the tile hairline
  are now 2px.
- Closed Nav overlay and Ask panel kept their controls in the tab order — added
  `inert`.

**Next:** the user's call. Candidates: per-destination `/explore/<slug>` pages (the
links are dead today), the remaining homepage sections, or the phase-2 chatbot.

---

## Decision Log

### 2026-12-22 — Ask Belagavi stops calling a model

The assistant was Claude Opus 5 behind `/api/chat`, with the district corpus
in a cache-controlled system prompt. It answered well. It also cost money per
question, on a site with no revenue — a bill that grows with success.

Replaced with `lib/local-guide`, which computes answers **in the browser**
from data the page already ships. No key, no route, no serverless
invocation, no CDN request, nothing to rate limit. ₹0 per answer, and it
works on a static export and offline.

**`/api/chat` is deleted, not disabled.** Nothing called it any more, but it
was publicly reachable with a live key and only in-memory rate limiting —
exactly the shape of a surprise bill. `lib/system-prompt.ts` and
`lib/tools.ts` are kept and marked dormant: they are the recipe for turning
a model back on, they are in no bundle, and rebuilding them later would be
real work.

**What was traded away: fluency.** It recognises intents and composes an
answer for each; it does not converse. An unrecognised question falls
through to search results rather than a reply. What was gained is that it
cannot invent a place, a distance or an opening time — every number is
computed from a coordinate or read from the department's list.


### 2026-09-25 — "Where this comes from" removed from /about

The provenance block — "The source" and "What it does not contain" — is gone.
Same reasoning as the "to be confirmed" block removed the same day: it was
written for an internal reader, cataloguing the gaps in the department's 2024
list (no hours, no fees, a reliable coordinate for 89 of 111, 108 of 111
photographed), and on a public site that reads as a list of our own
shortcomings rather than as candour.

What stayed, in the same section: the department's and the district office's
contact details. That is what a visitor came for. The section heading is now
"Who publishes this site".

**Provenance is not lost.** The source line under the district story still
names the document — *List of Tourist Places, Belagavi District, January to
December 2024* — and the date it was read, and the footer carries the same
attribution on every page. A government site should credit its source; it
does not need to publish an audit of it.

Removing the block also cleared the last stray place counts on `/about`
(101, 111, 89, 108) and a "Browse all 111 places" link that the earlier
counts sweep had missed.


### 2026-09-25 — "To be confirmed with the Department" removed: site is public

The `ToBeConfirmed` aside is deleted and gone from all eight pages that
carried it, along with the per-destination `todo` line.

It was a deliberate design decision, recorded as such: the department's 2024
list has no opening hours, fees, timetables or festival dates, nothing may be
invented (CLAUDE.md §3), and the block said plainly what was missing and what
we had asked for. **Superseded.** The site is now open to the public, and a
published list of open questions to a government department reads as an
internal ticket that escaped, not as candour.

**The data is kept, and that is the point.** `confirm` in
`content/plan-pages.ts` and `todo` in the destination records both stay,
annotated as no longer rendered. They are the brief for what is still missing
from the department, and deleting them would lose the record along with the
display.

**Not removed, and deliberately:** two pieces of event copy that also read
"to be confirmed" — `dateNote` on Kannada Rajyotsava ("Statewide date —
district programme to be confirmed") and the "Dates to be confirmed" fallback
where an event has no date. Those are ordinary public listing language about
a date that genuinely is not fixed. The alternatives are to show nothing or
to invent a date, and both are worse.

Also kept: the "Not in the department's list" note on the five destinations
outside the official list. That tells a visitor the description is limited,
which is for them, not for us.


### 2026-09-25 — Utility strip above the header: built, then rejected

A fixed strip above the header — office phone and email on the left, a
turmeric **Contribute** tab flush right — was asked for, built, shipped in
`34bfe2f`, and reverted in the next commit. The client did not like it.

**Do not re-propose it.** If it is ever wanted again, the working version is
recoverable with `git revert` of the revert; it is not lost.

What it cost, for the record: the header had to stop being a single element.
A second `fixed top-0` bar would need the header to carry a hard-coded `top`
offset equal to the strip's height, which breaks with the font size, the
padding or the reader's text-size setting — so the strip went *inside* the
header, and the background, border and hero scrim moved onto an inner
wrapper. That restructuring is what the revert undoes; the header is a single
fixed element again.

The contact details are unaffected — they were already in the footer, from
`DISTRICT_OFFICE`, and still are. Contribute is still in the footer's
statutory row.


| Date | Decision | Reasoning |
|------|----------|-----------|
| 2026-09-25 | next-intl adopted: `app/[locale]/` + middleware, **en only**, as-needed prefixes | The i18n foundation the user asked for. One locale means the same 145 URLs and zero visible change, but the tree is shaped for `/kn`. Most of the original Phase 2 list is now *done* — the `ui-strings` merge, hreflang, locale-aware canonicals and the sitemap loop all shipped 2026-09-25 and were tested with `kn` switched on. What is left is genuinely only: add `"kn"` to `routing.locales`, and supply a reviewed `messages/kn.json`. Kannada stays gated on real content. |
| 2026-09-25 | ~~`LanguageProvider` + `content/ui-strings.ts` stay until Phase 2~~ **Superseded the same day: both deleted.** | Two string systems in one render was a bug in waiting, not just duplication — they contended over `<html lang>`, and 11 strings existed twice. The user's call: one mechanism, no legacy baggage. The EN/ಕನ್ನಡ toggle went with them; its 23 Kannada strings are kept, unshipped, in `messages/kn.partial.json`. |
| 2026-09-25 | `[locale]` + middleware over route groups, accepting the no-JS 404 limitation | Route groups (the reverted 2026-09-23 architecture) render full-HTML 404s with no middleware, but forfeit next-intl's typed navigation. User chose the canonical next-intl structure; the cost is that 404 bodies are flight-payload-only for no-JS visitors (open Next.js bug with middleware rewrites). Status 404 + `noindex` are unaffected. |
| 2026-09-26 | Translation batches are capped by CHARACTERS, not by string count | Measured: Kannada costs ~5 output tokens per English character once JSON keys, confidences and notes are counted. A 40-string batch averaged ~10,900 output tokens and the largest exceeded a 16,384 ceiling, losing the batch. The reply is what has a limit, so the input's length is what must be bounded. |
| 2026-09-26 | `translate.mjs` streams its requests | The SDK refuses a non-streaming call whose `max_tokens` could take over ten minutes, throwing before it sends. Nothing to do with wanting progress output. |
| 2026-09-26 | ICU plural strings are validated structurally, not by brace equality | The strict check rejected correctly-translated plurals, because the innermost braces in `{count, plural, one{…}}` are the branch contents the prompt asks to be translated. Strict equality still applies to strings with no plural/select, where nothing inside a brace is translatable. |
| 2026-09-26 | **`/kn` ships with the department's destination text still English** — reverses 2026-09-23 and 2026-09-25 | The user's call: "we want the entire site converted to kn our side, it's fine if it is partial en for now." The earlier rule was that `/kn` must not publish pages whose bodies are English, for duplicate-content reasons. Everything the site authors IS Kannada; only the department's 111 descriptions are not, and `EnglishContentNotice` says so on the pages that show them. `i18n/routing.ts` still carried the old rule in a comment — updated, not left to mislead. |
| 2026-09-26 | Claude drafts the Kannada, not Google Cloud Translation | No new credential or billing decision, and it translates the ICU plural/rich-text strings Translate v2 had to skip. Decisive extra: a per-string confidence, which is what makes a 462-unit native review affordable. Machine translation of OUR interface copy is fine; the standing refusal to machine-translate the DEPARTMENT's official text is untouched. |
| 2026-09-26 | Kannada faces use `preload: false` and are declared only on a non-English document | Measured: preloading them from the shared layout cost every English page 212 KB of font it can never render. The swap flash on a Kannada page is the smaller harm. This is the second time these faces have been a pure cost to English visitors; do not re-add preload. |
| 2026-09-26 | The language toggle builds its href with `localePath()`, not `<Link locale=…>` | next-intl's Link prefixes even the default locale when `locale` is passed, so English links became `/en/explore` — a 307 redirect on every switch and `/en/…` URLs in the markup, both pointless under `localePrefix: "as-needed"`. |
| 2026-09-26 | The toggle renders nothing while there is one locale | Third time of asking. A language control that cannot deliver a second language is worse on a government site than none; tying it to `routing.locales.length` means it cannot exist before it works, and needs no one to remember to add it. |
| 2026-09-26 | List messages are read through `messageList()`, never a bare `as string[]` | A blind cast on `t.raw()` turns a deformed catalogue into `.map is not a function` thrown from inside a component, naming neither the key nor the file. The checked version names the key. It throws rather than rendering nothing, because the lists are the department's outstanding questions. |
| 2026-09-26 | `flatten`/`nest` live in one place (`scripts/lib/message-tree.mjs`), with a round-trip assertion | Two copies existed and disagreed about arrays, which is how `npm run translate` came to rebuild every list as an object. A list is one leaf for key lookup but many strings for translation; that distinction is now stated once. |
| 2026-09-26 | `enterLocale` in every route file is **enforced**, not conventional (check 7) | The prerender loss it prevents has no visible symptom — the build reports the page generated and serves it on demand. A comment had asserted the invariant was structural; it was not. |
| 2026-09-25 | **next-intl is the only translation mechanism**; `content/*.ts` holds data only | The user's explicit instruction — "one way to do translation, no legacy baggage". The dividing line that survives it: strings the site authors live in `messages/*.json`; slugs, hrefs, media refs, numbers, dates, contacts and the department's own sourced text stay data. Department destination text is not an exception to "one system" — it is not interface copy at all, and its Kannada has to come from the department. |
| 2026-09-25 | `params.locale` typed `string`, narrowed in `i18n/params.ts` — never `Locale` at the boundary | Next generates a props type per route where `params` is `Promise<{ locale: string }>`. Declaring `Locale` is narrower than that contract and fails the build's own validator. Narrow once, inside `enterLocale`/`localeOf`, and 404 on an unknown locale rather than falling back to English (which would be a soft 404). |
| 2026-09-25 | `setRequestLocale` is called *inside* `enterLocale`, not by each page | A page that initialises no i18n silently loses its static prerender while the build still reports it generated. Hiding the call would normally be wrong, but here it means a page cannot read its locale without declaring it, so the trap cannot be re-entered by omission. |
| 2026-09-25 | `CATEGORIES[].label` and `media.generated.ts` `alt` stay duplicated, with a drift check | Both are read by things that cannot call next-intl: the corpus builder (a plain Node script, under a golden hash) and the media pipeline (which cannot re-run without the gitignored 1.1 GB `photos/`). The catalogue is what renders; `check:i18n` fails the build if the two disagree. Chosen over hand-editing a generated file, which the next pipeline run would silently undo. |
| 2026-09-25 | Optional per-item messages are referenced by a **typed key stored in the data** | `t.has()` on a template key cannot type-check when only some members of a slug union have that key. So a card declares a `dateNote` whose type is the union of just the two keys that exist, and pointing at a caveat nobody wrote does not compile. |
| 2026-09-25 | `check:i18n` deliberately does not use the type system | The type guard failed silently for a day (`global.d.ts` had unresolvable imports, `skipLibCheck` hid it). A second, independent check cannot be defeated the same way. All five of its assertions were fault-injected. |
| 2026-09-25 | `NextIntlClientProvider` gets a picked namespace list, not the whole catalogue | 16 of 30 namespaces are server-only; shipping them cost ~4.4 kB gzipped per page in both HTML and RSC payload, on a site whose visitors are mostly on Indian mobile connections. A missing namespace is a runtime throw no type can catch, so the list ships with check 5 of `check:i18n`, which names the component. |
| 2026-09-25 | `content/officials.ts` designations stay English | The names and titles are a verbatim transcription from a client-supplied image ("D.K Shivakumar", "Dist. Incharge Minister"). The state publishes these titles in Kannada officially; ours would be an invention, and translating a verbatim transcription is a larger liberty than tidying one. Same reasoning as `official-links.ts`. |
| 2026-09-25 | Named namespaced message keys (`explore.h1`), not key-on-English-sentence | The reverted dictionary's key-on-source-text convention cannot carry into next-intl — ICU reads `.` in keys as namespaces and English sentences are full of dots. Typed keys via `i18n/global.d.ts` make drift a compile error instead of a runtime blank. |
| 2026-09-25 | ~16 strings switched ASCII `'` → typographic `’` | They render through the catalogue now, and en.json had no ASCII apostrophes left; matching the site's existing `&rsquo;` convention. One of only three rendered-text changes in the whole sweep — the others are the removed language toggle and "Explore by taluk" → "Browse by taluk". All three are confirmed by the visible-text diff in the Progress Log. |
| 2026-09-19 | Track progress in `MEMORY.md`, governed by `CLAUDE.md` | Work spans sessions; context resets. Keeps decisions and their reasoning from being re-litigated. |
| 2026-09-19 | Next.js + Tailwind over Vite or static HTML | Chosen specifically for the phase-2 chatbot: Route Handlers give a streaming server endpoint in-repo that can hold the API key. |
| 2026-09-19 | Fourth category is **Food & Flavours**, not "Cafes" | No cafe photography exists. `photos/Food` is dishes — misal pav, bhel, alepak, kunda. Honest to the assets, and a better tourism story. |
| 2026-09-19 | Hero ships image-only; slide model supports video + YouTube from day one | User will add hosted video later. Switching a slide is a one-line change in `content/hero.ts` — no component changes. Local video is gitignored. |
| 2026-09-19 | Destination content lives in typed objects, never prose in JSX | The same objects become the chatbot's corpus. Content in markup is invisible to it. |
| 2026-09-19 | **No vector DB / RAG for the chatbot** | Measured: the whole corpus is ~2,000 tokens against a 1M context window. It goes in the system prompt under `cache_control`. Simpler *and* more accurate than chunked retrieval, which can miss the one paragraph that answers the question. Revisit only if the corpus grows by orders of magnitude. |
| 2026-09-19 | Ask Belagavi built as a real streaming chat behind `lib/chat-transport.ts` | A disabled "coming soon" input would be thrown away in phase 2. The states that take time to build (streaming, loading, error) are built now against a replayed stream; phase 2 changes one file. |
| 2026-09-19 | Carousel left padding **measured in JS**, not `calc(100vw …)` | `100vw` includes the scrollbar; the `mx-auto max-w-[1600px]` container's inset does not. A CSS-only version is off by half a scrollbar width — which is exactly the kind of near-miss that made the section look sloppy in the first place. |
| 2026-09-19 | Card width varies with the number of cards in the category | Fixed 24% left the 4-card categories with half a screen of empty ivory. Rejected the alternative of centring a short row: it breaks alignment with the heading, which was the original complaint. |
| 2026-09-19 | Cards open a **quick view**, not `/explore/<slug>` | Those 111 pages do not exist and are not in this phase; every card was a dead link. The panel also carries the place into Ask Belagavi, which is more useful than a detail page would have been. Revisit if `/explore` is built. |
| 2026-09-19 | Kept `snap-mandatory` after a wrong diagnosis | Suspected it pinned short rows at scroll 0. Measured both modes with instant scrolling: identical. The apparent bug was the Browser pane not compositing frames. Recorded so it is not "fixed" again. |
| 2026-09-19 | `suppressHydrationWarning` on `<body>` in `app/layout.tsx` | Grammarly writes `data-gr-ext-installed` / `data-new-gr-c-s-check-loaded` onto `<body>` before React hydrates, producing a dev-only mismatch. Our `<body>` renders with no attributes, so nothing in the diff is ours. The flag applies one level deep — mismatches below `<body>` are still reported. **Do not remove it thinking it masks a real bug.** |
| 2026-09-19 | The photo-less **plaque** is the design, not a fallback | 92 of 111 destinations have no photograph and most never will. Treating it as a fallback would make the majority of the district's own tourism site look broken. The arch was never a photo frame — it is the shape of a card, and ink fills it as well as light does. |
| 2026-09-19 | **Taluk** is the browse axis; category is a secondary facet | Measured: temples 76, nature 17, historic 14, food 4 — the department classifies 62% of the district as Heritage/Religious. 13 taluks spread 3–14. Rejected fixing `inferCategory()` instead: `d.category` feeds the prompt cache and the public MCP tool schema. |
| 2026-09-19 | `/explore` filters client-side over server-rendered cells | Keeps all 111 in the static HTML for crawlers and no-JS, keeps `<Frame>` and the media manifest server-side, and makes filtering 111 attribute writes rather than 111 hydrated subtrees. Same pragmatism as the hand-rolled `<picture>` and the `ask-bus` window event. |
| 2026-09-19 | `byCategory` renamed to `picturedByCategory`, return type unchanged | It silently drops 83% of the dataset. Widening it would either break the build or render 92 invisible holes, because `ExperienceCard`/`QuickView` pass `d.media` straight into `<Frame>`. |
| 2026-09-19 | Dead `EN / ಕನ್ನಡ` toggle removed from the nav | It had no handler. A language control that does nothing promises a bilingual site that does not exist — worse on a government site than no control. `--font-kannada` and the Noto face stay loaded for when there is content. |
| 2026-09-19 | `Nav` + `AskBelagavi` live in `app/layout.tsx` | The App Router keeps a layout mounted across navigations, so a visitor mid-conversation can open a destination page and the conversation survives. Per-page rendering or `<a>` navigation destroys it on every click. |
| 2026-09-19 | Golden-hash assertion added to `check:corpus` | The existing test hashed five runs in one process — determinism, not stability. It cannot catch a commit that changes the corpus, which is the failure that silently costs every visitor a cold-cache request. |
| 2026-09-20 | Pages that need facts we lack ship with a `ToBeConfirmed` block | An empty page reads as unfinished; this reads as unanswered, which is true. Each item is phrased as a specific request, so the block is also the brief for the department. Rejected leaving the links out — the homepage already advertises these sections. |
| 2026-09-20 | `/plan/itineraries/weekend` exists but publishes no itinerary | `content/plan.ts` always said the day-by-day routing was never sourced. A plausible two-day plan under the state government's name, built on coordinates we distrust and hours we do not have, is worse than saying so and handing it to the assistant. |
| 2026-09-20 | No contact details anywhere in the footer | We have no department phone, address or email. In a footer they read as official. `/about` asks for them visibly instead. Also no social links and no newsletter, for the same reason. |
| 2026-09-20 | Visitor counts use Indian units (`lib/format.ts`) | `Math.round(n/1000) + "K"` rendered Chinchali's 20,03,000 as "2003K", live on the homepage. The full figures already use `toLocaleString("en-IN")`, so the compact form now matches: K, lakh, crore. |
| 2026-09-20 | `sitemap.ts` omits `lastModified` | `new Date()` would rewrite every entry on every build for content that has not changed — the same silent churn `lib/corpus.ts` is engineered to avoid. A hand-bumped constant if a date is ever needed. |
| 2026-09-20 | JSON-LD `geo` is published only for high/medium coordinates | A wrong coordinate in Google's index outlives any fix to the page. Enforced in three places — the Maps link label, the structured data, and `nearest()` — and verified across all 44 taluk-only pages. |
| 2026-09-20 | `karnatakatourism.org` adopted as a second source, recorded in `content/about.ts` | The 2024 PDF has no narrative about the district. The department's own site does, and it is the same client, so it clears the no-invented-content rule. Facts are re-expressed rather than pasted — their voice is not this site's, and verbatim reuse needs sign-off regardless. |
| 2026-09-20 | Where the department's own pages disagree, publish both | Best time to visit (Nov–Feb vs Oct–Mar) and Kittur Utsava (22–24 vs 23–25 Oct) conflict *within* their own site. Choosing one would manufacture a certainty the source does not have, under the state government's name. |
| 2026-09-20 | Every `CURATED` field is optional | `category` and `summary` are rendered into the cached prompt; `media` is not. Making the fields optional means adding a photograph to a destination costs zero cache invalidation, so curating imagery is cheap and only rewriting the department's words is expensive. Found because the golden-hash guard failed on exactly this. |
| 2026-09-20 | `congress_well_park.jpg` (repo root) must not be published | It is AI-generated, not a photograph — garbled signage ("HISTOBIC… 1SU4 SESSION") and malformed Kannada. Publishing a synthetic image of a real memorial on a government tourism site would be indefensible. The other loose root images are unaudited; `photos/` is clean. |
| 2026-09-20 | Department photographs extracted from the PDF, mapped **by name** | Images are not 1:1 with rows (7 of 30 pages disagree; some places have two, some rows cross a page break). Positional assignment would silently caption the wrong place. Geometry locates the row; reading its Tourist Place cell proves it. 101 of 101 rows identified. |
| 2026-09-20 | PDF photographs go on cards only, never heroes — `officialPhoto` + `cardImage()` | They are 225–735px and none reaches 1280. Separating the field from `media` makes the constraint structural rather than a convention someone can forget: anything full-bleed reads `media` and falls back to the plaque. |
| 2026-09-20 | The plaque design stays | It still carries `krishnapur`, `sri-kshetra` and `western-ghats`, and every future gap. Coverage went 20 → 108, but "no photograph" remains a state the site must render well. |
| 2026-09-20 | Watermarked image found in the department's own PDF (`athani`) | `www.Roaring-India.com` is baked into the photograph. The department did not shoot everything it publishes, so photography rights are now a question about the department's own sourcing, not just ours. Escalate before launch. |
| 2026-09-20 | `photos/` ignored, `public/media` committed | The 1.1 GB source library cannot go in git; the 87 MB of built derivatives can, and must, because a clone cannot regenerate them without the sources. Not ideal — git-lfs is the follow-up — but it beats a repo that cannot build. |
| 2026-09-20 | A production build fails without `NEXT_PUBLIC_SITE_URL` | The failure mode it replaces is silent: the site works, looks right, and points every canonical, OG image and sitemap entry at localhost. A broken build is strictly better than that. |
| 2026-09-20 | The grid renders outside the filter's Suspense boundary | A production build prerenders the fallback inside a boundary, so a grid nested in one is absent from the static HTML entirely. The filter finds it by id instead of owning it as children. **Verify streaming behaviour against `next start`, never `next dev`.** |
| 2026-09-20 | Explicit pause is separate from hover pause in the hero | Folding them together meant moving the pointer off the hero silently restarted playback the visitor had deliberately stopped. |
| 2026-09-20 | Department photographs get `alt=""` | All 100 share one generated string, so beside a card that already names the place a screen reader heard the name twice and learned nothing. An empty alt is correct for a decorative image, not a shortcut. Real descriptions remain an open question for the department. |
| 2026-09-20 | No CSP yet, deliberately | Destination pages emit inline JSON-LD and several components set inline styles, so a useful policy needs a nonce threaded through the layout. A CSP with `unsafe-inline` would be decoration. |
| 2026-09-20 | Geocoding query order is provider-aware | Nominatim needs maximum context; Google needs less. With the taluk in the query Google returns the taluk town, without it the village — 7 for 7 across tested villages. Using the Nominatim ordering with Google produced fewer usable points than OSM had. |
| 2026-09-20 | `APPROXIMATE` is not a geocoding failure | For an Indian village it is the correct precision — a village is an area, never ROOFTOP. Treating it as failure marked 77 of 101 unusable. Confidence now turns on whether the point coincides with the taluk town. |
| 2026-09-20 | A geocode contradicting the department's stated distance is downgraded | An over-shoot means a same-named place elsewhere in the district, which is the one failure that misdirects a real visitor. Over-shoots only: under-shoots are usually a place named after its own reference point. |
| 2026-09-20 | Leaked Maps key: user declined to rotate | Recorded rather than argued. It is the department's billing account, the key is restricted to 55 APIs instead of 3, and no Cloud-side daily quota exists. Rotation and restriction remain outstanding. |
| 2026-09-20 | The department's PDFs are linked, not mirrored | They live on the department's Drive, so a corrected edition replaces itself and the department keeps control. The trade-off is a dependency on those links staying public — if they become load-bearing, mirror into `public/` with the department's agreement. |
| 2026-09-20 | `/plan/itineraries` points at the department's eleven circuits | The page was asking whether the department had published itineraries. It had. Leaving the question up once the answer was in hand would have been the site stating something untrue about its own source. |
| 2026-09-20 | The official Kannada PDF cannot be used — broken character mapping | Not spacing noise: `ಕಪಿಲೇಶ್ವರ` extracts as `ಕಪಿಲೆೀಶವ ರ` and one word contains a Latin "A". Spurious spaces are repairable; wrong codepoints are not. **Do not attempt this extraction again without checking the characters, not just the structure.** Ask the department for the source document. |
| 2026-09-20 | Kannada toggle is client-side, not `/kn` routes | Routes are right once there is translated content. With English bodies, 145 Kannada URLs would be near-duplicate pages claiming a Kannada site that does not exist. Keeps all pages static; becomes routes when real content lands. |
| 2026-09-20 | Machine translation declined for official text, twice | Place names are what MT gets wrong, and these are the department's own published words on a government site. Cloud Translation is also not enabled on the key. Interface chrome is ours to translate; the department's descriptions are not. |
| 2026-09-19 | Own `<picture>` + build-time `sharp` pipeline over `next/image` | The pipeline emits exactly the widths and formats wanted; re-optimising would redo finished work. |

| 2026-09-19 | Script accents set in Cormorant italic rather than a script font | Four short decorative phrases do not justify a third typeface. Adding one would be a change to the design system, not a detail. |
| 2026-09-19 | Events are Kittur Utsava and Kannada Rajyotsava, with a "DATES TBC" badge state | These are the only two district events the department's list names. The reference layout's marathon and its date were invented; a wrong festival date sends a visitor on a long drive for nothing. |
| 2026-09-19 | `npm run verify` builds to `.next-verify` | Dev and production sharing `.next` killed the running dev server mid-session ("Cannot find module './577.js'"). |

**Rejected / superseded:**
- *Vercel AI SDK* — rejected for phase 2. An abstraction layer that costs direct
  access to prompt caching and tool use for a `useChat` hook we don't need.
- *Cusped multifoil arch mask* — superseded by a single broad ogee; the cusps read
  as a cloud once stretched to tile proportions.
- *Radial bottom-left hero scrim* — superseded by a two-part linear scrim; the
  radial version left the lower-right controls with no ground to sit on.
- *Rounded floating panels for the Plan band and event cards* (as in the
  reference layout) — rejected; the page is full-bleed and borderless throughout.

---

## Open Questions

- **Confirm 44 of the 52 YouTube videos against their destinations.**
  `content/youtube-review.json` lists each with the matcher's suggestion and
  its score. Only 8 matched a name or alias outright and are live; the rest
  are deliberately unlinked. The suggestions are NOT safe to accept in bulk —
  several are confidently wrong (Malaprabha Dam→Hidkal Dam, Torgal
  Fort→Rajahamsagad Fort, Mayakka Devi→Mavuli Devi). Fill `slug` in
  `content/videos.ts` as each is confirmed.
- **Nine videos name places that appear to be absent from the department's
  own 2024 list** — Examba, Rajguru Kalmata, Shanthi Giri, Holeamma,
  Mahasaheb Darga among them. Worth asking whether the list is incomplete or
  the videos cover places outside it.

- **Is Satish Jarkiholi still District In-charge Minister for Belagavi?** He
  was dropped on 2026-09-25 when the state row was replaced, because the
  banner the client supplied lists only the three state ministers and there
  was nothing to update a district post from. If the post still exists and is
  still his, he needs adding back.
- **Ask for proper portraits of Dr. G. Parameshwara and K. J. George.** Theirs
  were cut from a 2000×165 banner, so they are 98px against an 88px render —
  about 1.1×, effectively no retina resolution, and visibly softer than the
  rest of the row.
- **Confirm the six office-holders on `/about` before launch, and again at
  every cabinet reshuffle or district posting.** `content/officials.ts` names
  the Chief Minister, Deputy Chief Minister, District In-charge Minister,
  Minister of Tourism, Deputy Commissioner, Joint Director and Deputy
  Director. Nothing in the build will notice when one of them changes, and a
  wrong minister on a government site is not a cosmetic bug. `REVIEWED` in
  that file is the last date a human checked: 2026-09-24.
- **Ask the department for higher-resolution portraits.** Six of the eight
  are 152×152, cut from one composite (`rohit-singh` came separately at
  800×800 and is fine). They render at 88px, so only ~1.7×
  density — slightly soft on a retina screen, and they cannot be shown larger.

1. **Photography rights** — are all `photos/` assets cleared for public use, and do
   any need a credit line?
2. **The 7 unsourced destinations** (list above) — can the department confirm
   names, taluks and history, or should they be dropped from the homepage?
3. **Nature imagery** — can stills be sourced for Gokak Falls, Godachinmalki Falls
   and Naviluteertha? They're the district's headline nature sites and currently
   have video only.
4. **Video hosting** — YouTube, or department-hosted? Determines whether the
   `youtube` or a new `hosted` media kind is used.
5. **Kannada** — full translation, or English with Kannada place names? Affects
   whether the corpus and content model need a second language field.
6. **Deployment** — any departmental constraint (existing hosting, procurement)?
7. **Timeline** — any fixed review or launch date?
