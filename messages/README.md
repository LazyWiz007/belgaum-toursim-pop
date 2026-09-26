# `messages/` — the only place site copy lives

`en.json` is the catalogue. Every string the site itself authors is in here,
namespaced, and reached through `next-intl` — `getTranslations` on the server,
`useTranslations` on the client. There is no second mechanism: the
`content/ui-strings.ts` + `LanguageProvider` dictionary that used to run
alongside it was deleted on 2026-09-25.

`i18n/global.d.ts` types `en.json` as the shape of `Messages`, so a key that
does not exist is a compile error rather than a blank on the page.
`npm run check:i18n` verifies the same thing independently, because that type
augmentation has failed silently once already (see the comment in that file).

## What is NOT in here, and why

`content/*.ts` holds **data**: slugs, hrefs, media references, coordinates,
visitor numbers, dates — plus the Department of Tourism's own sourced text for
the district's destinations (`name`, `summary`, `history`, `officialCategory`,
`taluk`).

That department text is not an exception to "one system". It is not interface
copy for us to translate at all:

- `lib/corpus.ts` renders it into the assistant's system prompt under a
  `GOLDEN_SHA256` contract that `npm run check:corpus` enforces. Moving it would
  invalidate the prompt cache on every visitor's first request.
- Its Kannada has to come from the department, not from us. Their published
  Kannada PDF extracts with a broken character mapping (`ಕಪಿಲೇಶ್ವರ` arrives as
  `ಕಪಿಲೆೀಶವ ರ`, and one word contains a stray Latin "A"), so the source document
  is still outstanding.

Two smaller carve-outs, both deliberate and recorded in MEMORY.md:
`content/official-links.ts` labels stay English because they title English
pages on other people's domains, and `content/officials.ts` names are verbatim
transcriptions that must not be altered.

## `kn.json` — the Kannada catalogue

**It must be complete before `kn` joins `routing.locales`.** `check:i18n` check 4
enforces exactly that: once a locale is live, every key in `en.json` must exist
in its file, so an unfinished translation fails the build rather than blanking a
page. While `kn` is not live the same check only reports coverage.

It used to be called `kn.partial.json`, and the `.partial` was the safety device
— nothing could load a file by that name. That is retired: Kannada is now
shipping, and the safeguard is the review, not the filename.

> ⚠️ **This is a machine draft until a fluent reader has been through it.**
> Machine Kannada on a Karnataka government site, in the state's own language, is
> worse than English. `npm run translate -- --report` lists every string the
> model was unsure about, with its reason — start there.

The 19 strings that came from the deleted `content/ui-strings.ts` were written
without a Kannada speaker and carry no authority; the first translation run uses
`--all` so they are redrafted and reviewed like everything else. One known drift
they contain: `footer.taluksHeading` reads "Browse by taluk" in English while its
Kannada still says "Explore by taluk" (ತಾಲ್ಲೂಕಿನ ಪ್ರಕಾರ ಅನ್ವೇಷಿಸಿ).

## `npm run translate`

Drafts `kn.json` from `en.json` with Claude — see the header of
`scripts/translate.mjs` for why not Cloud Translation, and for what it refuses
to let the model touch. Three things worth knowing:

- **It never overwrites a human.** A string already in `kn.json` with no
  machine-written cache row is treated as hand-written and kept, so a reviewer's
  correction survives every later run. The cache is keyed on a hash of the
  ENGLISH, so editing an English string re-translates that one and nothing else.
- **Proper nouns never reach the model.** Place names, taluk names, dynasties and
  people are masked out and restored afterwards, staying in Latin script inside
  Kannada text — normal on Indian government sites. Transliterating them is a
  separate, human job.
- **A mangled string is rejected, not published.** If the proper-noun tokens or
  the ICU placeholders come back altered, that string is left in English and
  named at the end of the run.

It needs `ANTHROPIC_API_KEY` in `.env.local`. `--dry` prints the ledger and the
prompt without spending anything.

## What is still English on a Kannada page

By decision, not omission — say so in the notice rather than filing it as a bug:

1. **The department's 111 destination descriptions.** Their Kannada has to come
   from them, and their published Kannada PDF extracts with a broken character
   mapping. `common.englishContentNotice` tells the reader this.
2. **`content/official-links.ts` labels** — they title English pages on other
   people's domains.
3. **`content/officials.ts` names and designations** — a verbatim transcription
   from a client-supplied image. The state publishes those titles in Kannada
   itself; ours would be an invention.

Also: the search index's aliases are romanised ("belgaum belgaon", "savadatti
sawadatti"), so a visitor typing Kannada script matches nothing. Kannada-script
aliases are a follow-up once place names have Kannada at all.

## Turning Kannada on

1. `npm run translate -- --all`, then a fluent reader reviews `kn.json`.
2. Add `"kn"` to `locales` in `i18n/routing.ts`. That is the whole switch — the
   fonts, the locale-aware links, the toggle, hreflang, locale-aware canonicals
   and the sitemap loop are all already in place and inert at one locale.

Commit `3881181` is a since-reverted attempt at the same thing with a different
route structure. Read it for the font details, not for its architecture.
