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

## `kn.partial.json` — a seed, not a catalogue

**It is not loaded by anything.** `i18n/request.ts` imports
`messages/${locale}.json`, and `kn` is not in `routing.locales`, so nothing
resolves this file. The `.partial` in the name is the safeguard: renaming it to
`kn.json` is not enough to ship Kannada, and shipping it as-is would put a
92%-English page behind a Kannada URL.

It holds the 23 interface strings that the deleted `content/ui-strings.ts`
carried, remapped onto the current namespaces. They are kept because they are
the starting point for translation, not because they are ready:

> ⚠️ **These were written without a Kannada speaker.** They are standard terms
> and more likely right than wrong, but that is not the standard for a state
> government site in the state's own language. Every value needs a fluent
> reader before it is published.

One known drift to resolve at review time: `footer.taluksHeading` now reads
"Browse by taluk" in English, while its Kannada still says "Explore by taluk"
(ತಾಲ್ಲೂಕಿನ ಪ್ರಕಾರ ಅನ್ವೇಷಿಸಿ).

Four keys from the old dictionary were dropped rather than remapped, because
the English they translated no longer exists: `nav.experiences` (Experiences is
a homepage anchor, not a header link), `common.taluk`, and the two strings that
belonged to the removed language toggle. One of those is worth keeping by hand
if a Kannada locale ever ships — the honest notice the footer showed only in
Kannada:

> ಸ್ಥಳಗಳ ವಿವರಣೆಗಳು ಇಲಾಖೆಯ ಅಧಿಕೃತ ಇಂಗ್ಲಿಷ್ ಪಠ್ಯದಲ್ಲಿವೆ. ಕನ್ನಡ ಪಠ್ಯ ಶೀಘ್ರದಲ್ಲೇ.
> ("Destination descriptions are the department's official English text.")

## Turning Kannada on

The route tree is already shaped for it. In order:

1. Complete `kn.partial.json` against `en.json` — `npm run translate` drafts it,
   then a fluent reader reviews every string.
2. Rename it to `kn.json`, add `"kn"` to `routing.locales`.
3. Load Noto Sans Kannada, scoped to `:lang(kn)`. Request it **without** a
   weight array: it is a variable font, and asking `next/font` for discrete
   weights fails the build with a webpack `TypeError` that names neither the
   font nor the weight.
4. hreflang and locale-aware canonicals via `lib/canonical.ts`, and the
   `alternates.languages` loop already in `app/sitemap.ts`.
5. Switch internal links to the typed `Link` from `@/i18n/navigation` — a plain
   `href` on a `/kn` page leads silently back to English.

Commit `3881181` is a working reference for steps 3–5 (a since-reverted attempt
at the same thing with a different route structure). Read it for the hreflang
and font details, not for its architecture.
