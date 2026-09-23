"use client";

import { createContext, useCallback, useContext } from "react";
import { t, type Lang } from "@/content/ui-strings";
import { swapLocale } from "@/lib/i18n";

/**
 * Interface language, as decided by the route.
 *
 * This used to be a localStorage store that switched the chrome and nothing
 * else, with a note saying the plumbing would move to `/kn` routes the day
 * real content arrived. It has.
 *
 * The language is now a fact about the URL — `/explore` is English,
 * `/kn/explore` is Kannada — and it is handed in from the root layout rather
 * than read from the browser. That means it is already correct in the
 * server-rendered HTML: no flash of the wrong language on hydration, and no
 * possibility of the chrome disagreeing with the page it sits around.
 *
 * `<html lang>` is set by the root layout itself and is no longer written
 * here. A screen reader picks its voice from the document language, so it
 * has to be right in the markup, not corrected afterwards by an effect.
 *
 * localStorage survives for one job only: remembering which language a
 * returning visitor last chose, so the toggle can be a real navigation and
 * still feel sticky.
 */

const STORAGE_KEY = "belagavi:lang";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string };

const LanguageContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: (key) => t(key, "en"),
});

export function LanguageProvider({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  /**
   * Switching language is a navigation, not a state change.
   *
   * The two languages are two different documents under two different root
   * layouts, so this cannot be done by re-rendering — and should not be. A
   * real navigation means the Kannada page has its own URL to share, its own
   * entry in history, and `lang="kn"` in the markup rather than patched on
   * afterwards.
   *
   * The preference is recorded on the way out so a returning visitor can be
   * sent to the language they last picked.
   */
  const setLang = useCallback((next: Lang) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Preference just will not persist; the navigation still happens.
    }
    window.location.assign(swapLocale(next === "kn" ? "en" : "kn", window.location.pathname));
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: (key) => t(key, lang) }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang(): Ctx {
  return useContext(LanguageContext);
}
