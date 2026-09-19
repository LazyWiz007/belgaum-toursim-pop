# CLAUDE.md — Belagavi District Tourism Website

Guidance for Claude Code when working in this repository.

---

## 1. Project

A tourism website for **Belagavi district, Karnataka** (client: Karnataka Tourism
Department, via Dharma). The site showcases the district's destinations, heritage,
culture, festivals, food and travel logistics to prospective visitors.

**Status:** planning phase. Design direction, colour system, concept, IA and tech
stack are being decided with the user and must be recorded in `MEMORY.md` as they
are agreed — do not assume or invent them.

---

## 2. MEMORY.md — the project log (read first, write always)

`MEMORY.md` at the project root is the single source of truth for project progress
and decisions. It survives across sessions; this conversation does not.

**Rules:**

1. **Read `MEMORY.md` at the start of every session**, before answering questions,
   planning, or writing any code. If it does not exist, create it using the section
   structure below.
2. **Update it as work happens**, not at the end of a session. Write an entry when:
   - the user states a requirement, preference, colour, concept or constraint
   - a decision is made (design, content, stack, structure, naming)
   - a page, component or feature is built, changed or removed
   - something is deferred, blocked, or explicitly rejected (record *why*)
   - assets are added, sourced or organised
3. **Log decisions with their reason.** "Sage green as primary — client wants the
   Western Ghats/greenery association, not the usual saffron-tourism look" is
   useful. "Primary = green" is not.
4. **Keep it current, not append-only.** When a decision is superseded, update the
   live section and move the old decision to Decision Log with a note on what
   replaced it. `MEMORY.md` should always describe the project *as it stands now*.
5. **Never delete the Decision Log or Open Questions.** Rejected ideas stop us
   re-proposing them.
6. Use absolute dates (`2026-09-19`), never "yesterday" or "last week".
7. Keep it factual and skimmable — bullets over prose. No marketing language.
   If it is obvious from the code, it does not belong there; if it lives only in
   someone's head, it does.
8. At the end of a work session, append a dated line to **Progress Log** covering
   what changed, what works, and what is next.

**MEMORY.md section structure:**

```
# MEMORY.md
## Project Snapshot        — one paragraph: what this is, who it's for, where it stands
## Concept & Positioning   — the creative idea, tone, story the site tells
## Design System           — colours (with hex + reasoning), type, spacing, motion, imagery rules
## Site Structure          — pages, routes, navigation, content per page
## Tech Stack              — framework, styling, hosting, key dependencies + why
## Content & Assets        — sources, what exists, what's missing, naming conventions
## Progress Log            — dated entries, newest first
## Decision Log            — dated decisions + reasoning + anything rejected and why
## Open Questions          — awaiting the user's answer; remove once resolved
```

---

## 3. Working agreements

- **Plan before building.** This project is being designed conversationally. Do not
  scaffold an app, pick a framework, or generate pages until the relevant decision
  is in `MEMORY.md`.
- **Never invent client content.** Place names, history, timings, fees, festival
  dates and contact details come from the source PDFs or the user. Anything not
  sourced is marked `TODO: verify` — never plausible-sounding filler.
- **Bilingual awareness.** Source material exists in English and Kannada. Assume
  Kannada support (script rendering, font stack, and possibly a language toggle)
  is in scope until the user says otherwise.
- **Accessibility and performance are requirements, not polish.** Government
  tourism site: mobile-first, works on slow connections, semantic HTML, keyboard
  navigable, real alt text, colour contrast checked. Photo assets here are large
  and must be optimised before shipping.
- Ask when a decision would meaningfully change the work; make routine calls alone.

---

## 4. Source material in this repo

Raw, unorganised — treat as the content and asset library.

- `Belagavi_District_New_Tourist_Places_English_Official (1).pdf` — official
  destination list, English
- `Belagavi District_Tourist Places_in kannada.pdf` — same, Kannada
- `photos/` — ~40 location folders (Kittur, Savdatti, Nandgad, Sogal, Torgal,
  Raamtheerth, Yellur, Nippani, kamal basti, Museum, Food, Handicrafts,
  Tradition, Farming, Rajyotsav, kittur utsav, and more)
- `bmgtrsm ALL videos/` — six Google Drive video export folders
- Loose hero/landmark images: `hero_bg.jpg`, `belagavi_hills.jpg`,
  `chennamma_circle.jpg`, `chikka_basadi.jpg`, `kamal_basti.jpg`,
  `safa_masjid.jpg`, `congress_well_park.jpg`, `dhol_tasha.jpg`,
  `gandharv_auditorium.jpg`
- `karnataka toursim logo.png` — official logo; do not alter, recolour or crop it

Keep originals untouched. Optimised/derived assets go in a build or `public/`
directory once the stack is chosen.
