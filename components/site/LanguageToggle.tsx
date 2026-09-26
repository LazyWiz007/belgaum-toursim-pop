"use client";

import { useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { localePath } from "@/lib/canonical";
import { routing } from "@/i18n/routing";

/**
 * The current query string, as an external store.
 *
 * Switching language on `/explore?photos=only&sort=visitors` must not silently
 * reset the filters, so the toggle's href has to carry the query.
 *
 * `useSearchParams` would be the obvious hook and is the wrong one here: it opts
 * a statically rendered route into needing a Suspense boundary, and this
 * component lives in the layout, so that cost would land on every page. That
 * same hook in `ExploreFilters` is why `/explore` needs one, and it once shipped
 * an empty grid in production.
 *
 * `useSyncExternalStore` is the right shape instead — `window.location` IS an
 * external store, it is the pattern `TextSize` already uses, and returning ""
 * on the server means the first client render matches the server's with no
 * hydration mismatch. `getSnapshot` returns a fresh string each call but React
 * compares by value, so identical queries do not re-render.
 */
function subscribeToQuery(onChange: () => void): () => void {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

const getQuery = () => window.location.search;
const getServerQuery = () => "";

/**
 * The language control.
 *
 * ── ROUTE-BASED, NOT A PREFERENCE ───────────────────────────────────────
 *
 * The first version of this wrote a localStorage key and swapped 23 chrome
 * strings client-side. That whole system is gone: each language now has its own
 * URL, so switching is a navigation and the choice is shareable, linkable and
 * indexable. `usePathname` here is next-intl's — it returns the path with the
 * locale stripped, which is exactly the "same page, other language" target.
 *
 * ── IT RENDERS NOTHING AT ONE LOCALE ────────────────────────────────────
 *
 * `routing.locales` is a build-time constant, so with one locale this compiles
 * away rather than shipping a control that cannot do anything. That is not
 * defensive coding, it is a standing rule on this project: a dead language
 * toggle was removed twice (2026-09-19, 2026-09-25) because a government site
 * promising a bilingual experience it cannot deliver is worse than one that
 * makes no promise. It reappears on its own the day a second locale is added.
 *
 * ── THE LANGUAGE NAMES ARE NOT TRANSLATED ───────────────────────────────
 *
 * Each is written in its own script — "English", "ಕನ್ನಡ" — which is the
 * convention for a language switcher and the only version a reader who cannot
 * read the current language can recognise. So they are a constant here, not
 * catalogue keys. Only the group's accessible name is translated.
 */
const NATIVE_NAME: Record<string, string> = {
  en: "English",
  kn: "ಕನ್ನಡ",
};

export function LanguageToggle({
  solid = true,
  variant = "header",
}: {
  /** Header only: over the hero the type is ivory, past it charcoal. */
  solid?: boolean;
  variant?: "header" | "menu";
}) {
  const current = useLocale();
  const pathname = usePathname();
  const t = useTranslations("nav");

  const query = useSyncExternalStore(subscribeToQuery, getQuery, getServerQuery);

  if (routing.locales.length < 2) return null;

  const inMenu = variant === "menu";

  return (
    <nav
      aria-label={t("language")}
      className={[
        "label items-center text-[0.8125rem]",
        inMenu
          ? "flex min-h-11 text-charcoal/85"
          : [
              "hidden min-h-11 border-l pl-5 transition-colors duration-500 sm:inline-flex",
              solid ? "border-sandstone/40" : "border-ivory/35",
            ].join(" "),
      ].join(" ")}
    >
      {routing.locales.map((locale, i) => {
        const active = locale === current;
        return (
          <span key={locale} className="inline-flex items-center">
            {i > 0 && (
              <span aria-hidden="true" className="px-1.5 opacity-40">
                /
              </span>
            )}
            {active ? (
              // The current language is not a link to itself. `aria-current`
              // is how a screen reader is told which one is on; colour alone
              // would say it only to people who can see it.
              <span aria-current="true" className="text-turmeric">
                {NATIVE_NAME[locale] ?? locale}
              </span>
            ) : (
              <a
                /*
                 * Built with `localePath`, not next-intl's `<Link locale=…>`.
                 *
                 * Passing `locale` explicitly to that Link makes it emit the
                 * prefix even for the default locale, so switching back to
                 * English produced `/en/explore` — which the middleware then
                 * 307s to `/explore` (measured). That is a redirect on every
                 * switch and `/en/…` URLs in the markup, both for nothing;
                 * `localePrefix: "as-needed"` exists precisely so English has
                 * no prefix.
                 *
                 * A plain anchor rather than a client navigation is the right
                 * call here too: the document's language changes, which means
                 * a new `<html lang>` and a different font stack. A full load
                 * is honest about that and avoids carrying a stale locale
                 * context across.
                 */
                href={`${localePath(locale, pathname)}${query}`}
                // The label is the language in its own script, so a Kannada
                // reader can find it without reading English. `hrefLang` tells
                // assistive tech and crawlers what is on the other end.
                hrefLang={locale}
                lang={locale}
                className={
                  inMenu
                    ? "transition-colors duration-500 hover:text-forest"
                    : solid
                      ? "text-charcoal/85 transition-colors duration-500 hover:text-forest"
                      : "text-ivory transition-colors duration-500 hover:text-warm"
                }
              >
                {NATIVE_NAME[locale] ?? locale}
              </a>
            )}
          </span>
        );
      })}
    </nav>
  );
}
