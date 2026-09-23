import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site-url";
import type { Lang } from "@/lib/i18n";

/**
 * The document-level metadata, per language.
 *
 * `alternates.languages` is what tells a search engine that `/explore` and
 * `/kn/explore` are the same page in two languages rather than duplicates of
 * each other. Without it a Kannada page that is 70% proper nouns looks like
 * near-duplicate content and one of the pair gets dropped.
 *
 * `x-default` points at English: it is the source language, and the one a
 * reader with no Kannada preference should land on.
 */
export function rootMetadata(lang: Lang): Metadata {
  const kn = lang === "kn";
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: kn ? "ಬೆಳಗಾವಿ — ಕರ್ನಾಟಕ ಪ್ರವಾಸೋದ್ಯಮ" : "Belagavi — Karnataka Tourism",
      template: kn ? "%s · ಬೆಳಗಾವಿ ಪ್ರವಾಸೋದ್ಯಮ" : "%s · Belagavi Tourism",
    },
    description: kn
      ? "ಕೋಟೆಗಳು, ಬಸದಿಗಳು ಮತ್ತು ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು. ಬೆಳಗಾವಿ ಜಿಲ್ಲೆಯ ಪರಂಪರೆ, ಭೂದೃಶ್ಯ ಮತ್ತು ಆಹಾರವನ್ನು ಅನ್ವೇಷಿಸಿ."
      : "Forts, basadis and the Western Ghats. Discover Belagavi district: its heritage, its landscapes and its food.",
    alternates: {
      canonical: kn ? "/kn" : "/",
      languages: { en: "/", kn: "/kn", "x-default": "/" },
    },
  };
}

/**
 * A page's canonical plus both language alternates.
 *
 * hreflang has to be reciprocal — Google ignores a pair where only one side
 * points at the other, and each of these pages sets its own
 * `alternates.canonical`, which replaces the `languages` the root layout
 * declares rather than merging with it. So every page states the pair itself.
 */
export function alternates(path: string) {
  const kn = path === "/" ? "/kn" : `/kn${path}`;
  return { canonical: path, languages: { en: path, kn, "x-default": path } };
}
