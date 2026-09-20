"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import { t, type Lang } from "@/content/ui-strings";

/**
 * Interface language.
 *
 * Client-side and localStorage-backed, deliberately — NOT `/kn` routes.
 *
 * Route-based i18n is the right answer when there is translated *content*
 * to serve, because each language gets its own indexable URL. We do not
 * have that yet: the department's Kannada PDF extracts as corrupted text,
 * so destination descriptions remain in English. Prerendering 145 Kannada
 * URLs whose body text is English would publish near-duplicate pages and
 * tell search engines there is a Kannada site when there is not.
 *
 * So this switches the chrome only, leaves all 145 pages static, and the
 * plumbing moves to `/kn` routes the day real content arrives.
 *
 * `<html lang>` is updated with the toggle. A screen reader announces text
 * in the language the document declares, so leaving it at "en" while
 * showing Kannada would make the navigation unintelligible — worse than
 * not translating it at all.
 */

const STORAGE_KEY = "belagavi:lang";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string };

const LanguageContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: (key) => t(key, "en"),
});

/**
 * The stored preference, as an external store.
 *
 * `useSyncExternalStore` rather than useState + useEffect: localStorage IS
 * an external store, so this is what the hook is for. It also reads the
 * real value during hydration instead of rendering English and correcting
 * on the next commit — no flash of the wrong language — and subscribing to
 * `storage` means switching language in one tab switches it in the others.
 */
const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot(): Lang {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "kn" ? "kn" : "en";
  } catch {
    // Private browsing, or storage blocked. English is a fine default.
    return "en";
  }
}

/** The server cannot know a per-visitor preference. */
function getServerSnapshot(): Lang {
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Preference just will not persist; the toggle still works this visit.
    }
    // `storage` only fires in OTHER tabs, so this tab is told directly.
    listeners.forEach((l) => l());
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
