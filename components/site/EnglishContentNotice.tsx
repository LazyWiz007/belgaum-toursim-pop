import { getLocale, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

/**
 * "The description below is the department's English."
 *
 * Shown only when the page is NOT in the default locale, beside the places that
 * actually carry the Department of Tourism's own prose — a destination page, a
 * taluk page, the explore index.
 *
 * ── WHY THIS EXISTS ─────────────────────────────────────────────────────
 *
 * A Kannada page with an English paragraph in the middle of it looks broken. It
 * is not: the department's 111 destination descriptions are their words, their
 * Kannada has to come from them, and the Kannada PDF they have published
 * extracts with a broken character mapping (`ಕಪಿಲೇಶ್ವರ` arrives as
 * `ಕಪಿಲೆೀಶವ ರ`). Machine-translating another body's official text was declined
 * twice on principle. So the honest thing is to say so where the reader meets
 * it, rather than letting them conclude the site is half-finished.
 *
 * It renders nothing in English, where there is nothing to disclose — the
 * content IS the department's English — and nothing at all while there is only
 * one locale.
 *
 * Retire this component when the department supplies their source document.
 */
export async function EnglishContentNotice() {
  if (routing.locales.length < 2) return null;

  const locale = await getLocale();
  if (locale === routing.defaultLocale) return null;

  const t = await getTranslations("common");

  return (
    <p
      className="mt-6 max-w-2xl border-l-2 border-sandstone/50 pl-5 text-[0.875rem]
                 leading-relaxed text-moss"
    >
      {t("englishContentNotice")}
    </p>
  );
}
