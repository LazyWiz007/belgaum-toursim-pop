import type { Metadata } from "next";

/**
 * Rewrite an English page's metadata for its Kannada twin.
 *
 * The Kannada routes re-export the English page's `metadata`, which carries
 * `alternates.canonical: "/explore"`. Left alone, every Kannada page declares
 * the English page as its canonical — which tells Google the Kannada version
 * is a duplicate and should not be indexed at all. That would quietly undo
 * the entire point of giving Kannada its own URLs.
 *
 * So the canonical moves under `/kn`, and both pages advertise each other
 * through `languages`. `x-default` stays on English: it is the source
 * language and the right landing place for a reader with no preference.
 */
export function toKannada(meta: Metadata): Metadata {
  const raw = meta.alternates?.canonical;
  const en = typeof raw === "string" ? raw : (raw?.toString() ?? "/");
  const kn = en === "/" ? "/kn" : `/kn${en}`;

  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      canonical: kn,
      languages: { en, kn, "x-default": en },
    },
  };
}
