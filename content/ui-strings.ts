/**
 * Interface strings, English and Kannada.
 *
 * ── WHAT THIS COVERS, AND WHAT IT DOES NOT ──────────────────────────────
 *
 * This is the site's own CHROME: navigation, buttons, footer labels. It is
 * text we wrote, so translating it is ours to do.
 *
 * It does NOT cover the 101 destination descriptions. Those are the
 * Department of Tourism's official words, and the department has already
 * published them in Kannada — but its PDF extracts as corrupted text. Not
 * spacing noise: the character mapping itself is wrong, so `ಕಪಿಲೇಶ್ವರ`
 * comes out as `ಕಪಿಲೆೀಶವ ರ` and one word contains a stray Latin "A". The
 * spurious spaces could be repaired; the wrong codepoints cannot, because
 * the information is gone.
 *
 * So destination text stays in English until the department supplies the
 * source document the PDF was made from. Machine-translating official
 * government text — and place names in particular — was considered and
 * declined. The language toggle says this plainly rather than leaving a
 * reader to discover it.
 *
 * ── THESE TRANSLATIONS NEED A NATIVE REVIEW ─────────────────────────────
 *
 * They were written without a Kannada speaker. They are standard terms and
 * are more likely right than wrong, but "more likely right than wrong" is
 * not the standard for a state government site in the state's own language.
 * Every string below should be read by someone fluent before launch. This
 * is on the list for the department along with the source document.
 */

export type Lang = "en" | "kn";

export const LANGUAGES: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
];

type Strings = Record<string, { en: string; kn: string }>;

export const UI: Strings = {
  // Navigation
  "nav.explore": { en: "Explore", kn: "ಅನ್ವೇಷಿಸಿ" },
  "nav.plan": { en: "Plan Your Trip", kn: "ಪ್ರವಾಸ ಯೋಜನೆ" },
  "nav.experiences": { en: "Experiences", kn: "ಅನುಭವಗಳು" },
  "nav.events": { en: "Events", kn: "ಕಾರ್ಯಕ್ರಮಗಳು" },
  "nav.stories": { en: "Stories", kn: "ಕಥೆಗಳು" },
  "nav.about": { en: "About", kn: "ನಮ್ಮ ಬಗ್ಗೆ" },
  "nav.search": { en: "Search", kn: "ಹುಡುಕಿ" },
  "nav.more": { en: "More", kn: "ಇನ್ನಷ್ಟು" },
  "nav.openMenu": { en: "Open menu", kn: "ಮೆನು ತೆರೆಯಿರಿ" },
  "nav.closeMenu": { en: "Close menu", kn: "ಮೆನು ಮುಚ್ಚಿ" },
  "nav.home": { en: "Belagavi — Karnataka Tourism, home", kn: "ಬೆಳಗಾವಿ — ಕರ್ನಾಟಕ ಪ್ರವಾಸೋದ್ಯಮ, ಮುಖಪುಟ" },

  // Shared
  "common.skipToContent": { en: "Skip to content", kn: "ವಿಷಯಕ್ಕೆ ಹೋಗಿ" },
  "common.askBelagavi": { en: "Ask Belagavi", kn: "ಬೆಳಗಾವಿಯನ್ನು ಕೇಳಿ" },
  "common.allPlaces": { en: "All tourist places", kn: "ಎಲ್ಲಾ ಪ್ರವಾಸಿ ಸ್ಥಳಗಳು" },
  "common.taluk": { en: "Taluk", kn: "ತಾಲ್ಲೂಕು" },
  "common.district": { en: "Belagavi District", kn: "ಬೆಳಗಾವಿ ಜಿಲ್ಲೆ" },

  // Footer
  "footer.exploreByTaluk": { en: "Explore by taluk", kn: "ತಾಲ್ಲೂಕಿನ ಪ್ರಕಾರ ಅನ್ವೇಷಿಸಿ" },
  "footer.plan": { en: "Plan", kn: "ಯೋಜನೆ" },
  "footer.theDistrict": { en: "The district", kn: "ಜಿಲ್ಲೆ" },
  "footer.government": { en: "Government of Karnataka", kn: "ಕರ್ನಾಟಕ ಸರ್ಕಾರ" },
  "footer.department": { en: "Department of Tourism", kn: "ಪ್ರವಾಸೋದ್ಯಮ ಇಲಾಖೆ" },

  // The honest notice shown when Kannada is on.
  "lang.contentNotice": {
    en: "Destination descriptions are the department's official English text.",
    kn: "ಸ್ಥಳಗಳ ವಿವರಣೆಗಳು ಇಲಾಖೆಯ ಅಧಿಕೃತ ಇಂಗ್ಲಿಷ್ ಪಠ್ಯದಲ್ಲಿವೆ. ಕನ್ನಡ ಪಠ್ಯ ಶೀಘ್ರದಲ್ಲೇ.",
  },
  "lang.switchTo": { en: "ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ", kn: "Switch to English" },
};

/** Look up a string. Falls back to English, never to a missing key. */
export function t(key: string, lang: Lang): string {
  const entry = UI[key];
  if (!entry) return key;
  return entry[lang] || entry.en;
}
