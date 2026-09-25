"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
// next-intl's router keeps pushes locale-aware; at a single locale it
// behaves identically to next/navigation's, but it is the seam Phase 2
// needs (a plain push on a `/kn` page would lead back to English).
import { useRouter } from "@/i18n/navigation";
import MiniSearch from "minisearch";
import type { SearchDoc } from "@/lib/search-index";
import { onSearch } from "@/lib/search-bus";

/**
 * Site search.
 *
 * The whole index — about 135 documents — ships with the page and is
 * searched in the browser. At this size that is both the fastest option and
 * the one with no moving parts: nothing to host, nothing to keep in sync,
 * and it works on a purely static deployment.
 *
 * Built as an ARIA combobox rather than a list of links, because that is
 * what it behaves like: the input keeps focus, the arrow keys move through
 * results without moving focus, and `aria-activedescendant` tells a screen
 * reader which one is current. Enter opens it, Escape closes.
 */

const OPTIONS = {
  fields: ["title", "alt", "context", "body"],
  storeFields: ["title", "context", "href", "group", "weight"],
  searchOptions: {
    // Results as you type — nobody finishes a word before expecting them.
    prefix: true,
    // One edit per four characters. Enough for "Chennama" -> "Chennamma"
    // without "Gokak" matching half the district.
    fuzzy: 0.25,
    boost: { title: 4, alt: 3, context: 2 },
    combineWith: "AND" as const,
  },
};

const GROUP_ORDER = ["Places", "Taluks", "Plan", "Events", "Pages"];

export function SiteSearch({ docs }: { docs: SearchDoc[] }) {
  const router = useRouter();
  const t = useTranslations("search");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // GROUP_ORDER values are match keys against `r.group` in the search index;
  // only the rendered heading is translated.
  const groupHeadings: Record<string, string> = {
    Places: t("groupPlaces"),
    Taluks: t("groupTaluks"),
    Plan: t("groupPlan"),
    Events: t("groupEvents"),
    Pages: t("groupPages"),
  };

  const mini = useMemo(() => {
    const m = new MiniSearch<SearchDoc>(OPTIONS);
    m.addAll(docs);
    return m;
  }, [docs]);

  const results = useMemo(() => {
    const q = query.trim();
    if (q.length < 2) return [];
    const hits = mini.search(q) as unknown as (SearchDoc & { score: number })[];
    // MiniSearch ranks by relevance; within near-equal relevance the
    // busier place is the better guess, so visitor count breaks ties.
    return hits
      .sort((a, b) => b.score - a.score || b.weight - a.weight)
      .slice(0, 12);
  }, [query, mini]);

  // Open from the nav button, or from anywhere with the keyboard.
  useEffect(() => {
    const off = onSearch(() => setOpen(true));
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "/" && !/^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      off();
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      const next = e.key === "ArrowDown" ? active + 1 : active - 1;
      const i = (next + results.length) % results.length;
      setActive(i);
      listRef.current?.querySelectorAll("li")[i]?.scrollIntoView({ block: "nearest" });
    }
    if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active].href);
    }
  };

  /**
   * Group for display, but number the options in the flat order the arrow
   * keys walk. Built here rather than by incrementing a counter during
   * render — a variable mutated mid-render gives a different answer on a
   * re-render that bails out partway.
   */
  const grouped = useMemo(() => {
    let n = 0;
    return GROUP_ORDER.map((g) => ({
      group: g,
      items: results
        .filter((r) => r.group === g)
        .map((r) => ({ ...r, optionIndex: n++ })),
    })).filter((g) => g.items.length > 0);
  }, [results]);

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh] transition-opacity duration-300 ${
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={t("closeAria")}
        onClick={() => setOpen(false)}
        className="absolute inset-0 cursor-default bg-forest/60 backdrop-blur-[2px]"
      />

      <div className="relative w-full max-w-2xl overflow-hidden rounded-sm bg-ivory shadow-2xl">
        <div className="flex items-center gap-3 border-b border-sandstone/30 px-5">
          <svg width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0 text-moss">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-autocomplete="list"
            aria-activedescendant={results[active] ? `search-opt-${active}` : undefined}
            aria-label={t("inputAria")}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              // Reset the highlight here rather than in an effect: the
              // query changing IS this event, so there is nothing to
              // synchronise afterwards.
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={t("placeholder")}
            className="w-full bg-transparent py-5 text-[1.0625rem] text-charcoal placeholder:text-charcoal/40 focus:outline-none"
          />
          <kbd className="label hidden shrink-0 rounded border border-sandstone/50 px-2 py-1 text-[0.625rem] text-moss sm:block">
            Esc
          </kbd>
        </div>

        <p aria-live="polite" className="sr-only">
          {query.trim().length < 2 ? "" : t("resultCount", { count: results.length })}
        </p>

        <div className="max-h-[55vh] overflow-y-auto">
          {query.trim().length >= 2 && results.length === 0 && (
            <p className="px-5 py-10 text-center leading-relaxed text-charcoal/60">
              {t("nothingMatches", { query: query.trim() })}
              <span className="mt-1 block text-[0.875rem]">{t("emptyHint")}</span>
            </p>
          )}

          <ul id="search-results" ref={listRef} role="listbox" aria-label={t("resultsAria")}>
            {grouped.map((g) => (
              <li key={g.group} role="presentation">
                <p className="label sticky top-0 bg-ivory px-5 pb-2 pt-4 text-sandstone">
                  {groupHeadings[g.group]}
                </p>
                <ul role="presentation">
                  {g.items.map((r) => {
                    const i = r.optionIndex;
                    return (
                      <li
                        key={r.id}
                        id={`search-opt-${i}`}
                        role="option"
                        aria-selected={i === active}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => go(r.href)}
                        className={`cursor-pointer px-5 py-3 transition-colors ${
                          i === active ? "bg-sandstone/20" : ""
                        }`}
                      >
                        <span className="block font-serif text-[1.1875rem] text-forest">
                          {r.title}
                        </span>
                        <span className="label mt-0.5 block text-moss/80">{r.context}</span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>

          {query.trim().length < 2 && (
            <p className="px-5 py-10 text-center text-[0.9375rem] leading-relaxed text-charcoal/55">
              {t("preQueryHint")}
              <span className="mt-1 block">
                {t.rich("kbdHint", {
                  kbd: (chunks: ReactNode) => <kbd className="font-sans">{chunks}</kbd>,
                })}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
