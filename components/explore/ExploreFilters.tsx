"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Category } from "@/content/destinations";

/**
 * Filtering for /explore.
 *
 * The 111 cells are NOT owned by this component. They are server-rendered
 * elsewhere on the page and found by id, and this walks them setting
 * `hidden` and `order`.
 *
 * Found by id rather than taken as `children` for a specific reason:
 * `useSearchParams()` forces a Suspense boundary, and a production build
 * prerenders the *fallback* inside one. As children the whole grid sat
 * inside that boundary, so the static HTML shipped an empty placeholder and
 * the cards appeared only after hydration — the exact opposite of the
 * no-JS/crawler guarantee below. Keeping them outside restores it.
 *
 * That is deliberate, and the reasons compound:
 *  - no destination data crosses into the client bundle, so `<Frame>` stays
 *    a server component and the media manifest's inline blur URIs never ship
 *  - all 111 are in the static HTML, so crawlers and no-JS visitors get the
 *    complete index rather than an empty shell
 *  - filtering is 111 attribute writes, not 111 hydrated React subtrees
 *
 * It matches how the rest of this repo works: a hand-rolled `<picture>`
 * instead of next/image, a window event bus instead of a context provider.
 */

type Props = {
  total: number;
  categories: { id: Category; label: string; numeral: string }[];
  /** id of the <ul> to filter. It lives outside this component — see below. */
  gridId: string;
};

type Sort = "name" | "visitors";
type Photos = "all" | "only";

const SORTS: { id: Sort; label: string }[] = [
  { id: "name", label: "A–Z" },
  { id: "visitors", label: "Most visited" },
];

export function ExploreFilters({ total, categories, gridId }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [category, setCategory] = useState<Category | null>(
    (params.get("category") as Category | null) ?? null,
  );
  const [photos, setPhotos] = useState<Photos>(params.get("photos") === "only" ? "only" : "all");
  const [sort, setSort] = useState<Sort>(params.get("sort") === "visitors" ? "visitors" : "name");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [shown, setShown] = useState(total);

  /**
   * Walk the server-rendered cells, show/hide and reorder them, and report
   * how many are left visible.
   */
  const apply = useCallback(() => {
    const root = document.getElementById(gridId);
    if (!root) return 0;
    const needle = query.trim().toLowerCase();
    let visible = 0;

    for (const el of root.querySelectorAll<HTMLElement>("[data-place]")) {
      const match =
        (category === null || el.dataset.category === category) &&
        (photos === "all" || el.dataset.photo === "1") &&
        (needle === "" || (el.dataset.text ?? "").includes(needle));

      el.hidden = !match;
      // Both orderings are precomputed server-side, so sorting is a style
      // write per cell rather than a re-render.
      el.style.order = (sort === "visitors" ? el.dataset.vrank : el.dataset.arank) ?? "0";
      if (match) visible++;
    }
    return visible;
  }, [category, photos, sort, query, gridId]);

  useEffect(() => {
    // This effect's job is to synchronise an external system — the DOM — and
    // the count is read back out of that walk rather than derived. It cannot
    // be computed during render: this component holds no destination data by
    // design, which is what keeps the media manifest out of the client
    // bundle. So the setState is the result of the sync, not a cascade.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown(apply());
  }, [apply]);

  /** Mirror state into the URL so a filtered view can be shared and undone. */
  useEffect(() => {
    const next = new URLSearchParams();
    if (category) next.set("category", category);
    if (photos === "only") next.set("photos", "only");
    if (sort === "visitors") next.set("sort", "visitors");
    if (query.trim()) next.set("q", query.trim());
    const qs = next.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    // Debounced: the search box would otherwise push a history entry per
    // keystroke.
    const t = setTimeout(() => router.replace(url, { scroll: false }), 150);
    return () => clearTimeout(t);
  }, [category, photos, sort, query, pathname, router]);

  const reset = () => {
    setCategory(null);
    setPhotos("all");
    setQuery("");
  };

  return (
    <>
      <div className="flex flex-col gap-8 border-y border-sandstone/30 py-8">
        <fieldset className="flex flex-wrap items-baseline gap-x-8 gap-y-4 sm:gap-x-12">
          <legend className="sr-only">Filter by category</legend>
          <Toggle on={category === null} onClick={() => setCategory(null)} numeral="00">
            All
          </Toggle>
          {categories.map((c) => (
            <Toggle
              key={c.id}
              on={category === c.id}
              onClick={() => setCategory(category === c.id ? null : c.id)}
              numeral={c.numeral}
            >
              {c.label}
            </Toggle>
          ))}
        </fieldset>

        <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
          <fieldset className="flex items-center gap-5">
            <legend className="sr-only">Filter by photography</legend>
            <span className="label text-sandstone">Show</span>
            <Pill on={photos === "all"} onClick={() => setPhotos("all")}>
              All places
            </Pill>
            <Pill on={photos === "only"} onClick={() => setPhotos("only")}>
              With photographs
            </Pill>
          </fieldset>

          <fieldset className="flex items-center gap-5">
            <legend className="sr-only">Sort</legend>
            <span className="label text-sandstone">Sort</span>
            {SORTS.map((s) => (
              <Pill key={s.id} on={sort === s.id} onClick={() => setSort(s.id)}>
                {s.label}
              </Pill>
            ))}
          </fieldset>

          <div className="flex min-w-[15rem] flex-1 items-center gap-3 border-b border-sandstone/40 pb-1.5 focus-within:border-turmeric">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0 text-moss">
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              id="find"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a place, a temple, a fort…"
              aria-label="Find a place"
              className="w-full bg-transparent py-1.5 text-[0.9375rem] text-charcoal placeholder:text-charcoal/40 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <p aria-live="polite" aria-atomic="true" className="label pt-8 text-moss">
        {shown === total ? `All ${total} places` : `Showing ${shown} of ${total} places`}
      </p>

      <div className="mt-10">
        {shown === 0 && (
          <div className="py-16">
            <p className="font-serif text-[1.75rem] leading-tight text-forest">
              {photos === "only"
                ? "No photographs yet for this selection."
                : "Nothing matches that."}
            </p>
            <p className="mt-3 max-w-lg leading-relaxed text-charcoal/75">
              {photos === "only"
                ? "The department lists these places, but we hold no photography of them yet. Every one of them still has a page."
                : "Try a different spelling, or browse by taluk."}
            </p>
            <button
              type="button"
              onClick={photos === "only" ? () => setPhotos("all") : reset}
              className="label mt-6 inline-flex min-h-[44px] items-center gap-2 text-forest transition-colors hover:text-turmeric"
            >
              {photos === "only" ? "Show all places" : "Clear filters"}
              <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
                <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </>
  );
}

/** The numbered serif index, matching CategoryIndex on the homepage. */
function Toggle({
  on,
  onClick,
  numeral,
  children,
}: {
  on: boolean;
  onClick: () => void;
  numeral: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className="group flex items-baseline gap-2.5 text-left sm:gap-3.5"
    >
      <span
        className={`label tabular-nums transition-colors duration-500 ${on ? "text-turmeric" : "text-moss/60 group-hover:text-moss"}`}
      >
        {numeral}
      </span>
      <span className="relative">
        <span
          className={`font-serif text-[1.35rem] leading-tight transition-colors duration-500 sm:text-[1.5rem] ${on ? "text-forest" : "text-moss/70 group-hover:text-forest"}`}
        >
          {children}
        </span>
        <span
          aria-hidden="true"
          className={`absolute -bottom-1.5 left-0 h-[2px] w-full origin-left bg-turmeric transition-transform duration-[700ms] ${on ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50"}`}
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        />
      </span>
    </button>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`label min-h-[44px] transition-colors duration-500 ${on ? "text-forest" : "text-charcoal/45 hover:text-moss"}`}
    >
      <span className={on ? "border-b-2 border-turmeric pb-1" : "border-b-2 border-transparent pb-1"}>
        {children}
      </span>
    </button>
  );
}
