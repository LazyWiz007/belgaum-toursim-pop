"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
// usePathname/useRouter from next-intl, not next/navigation: the plain
// ones see the middleware's internal `/en` prefix, so the mirrored filter
// URL would become `/en/explore?…` and round-trip through a redirect.
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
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

const SORTS: { id: Sort; label: "az" | "mostVisited"; icon: ReactNode }[] = [
  {
    id: "name",
    label: "az",
    // Letters over a down arrow: the one sort glyph that needs no legend.
    icon: (
      <>
        <path d="M2 6.5L4 1.5l2 5M2.6 5h2.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2.2 9.5h3.6L2.2 14.5h3.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M11 2v12m0 0l-2.2-2.4M11 14l2.2-2.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    id: "visitors",
    label: "mostVisited",
    // Ascending bars — the footfall figure these are ranked on.
    icon: (
      <>
        <path d="M2 14V10M6.67 14V7M11.33 14V4.5M16 14V1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </>
    ),
  },
];

export function ExploreFilters({ total, categories, gridId }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const t = useTranslations("filters");
  const tCat = useTranslations("categories");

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
      <div className="flex flex-col gap-6 border-y border-sandstone/30 py-6 sm:gap-8 sm:py-8">
        <fieldset className="flex flex-wrap items-baseline gap-x-5 gap-y-3 sm:gap-x-12 sm:gap-y-4">
          <legend className="sr-only">{t("categoryLegend")}</legend>
          <Toggle on={category === null} onClick={() => setCategory(null)} numeral="00">
            {t("all")}
          </Toggle>
          {categories.map((c) => (
            <Toggle
              key={c.id}
              on={category === c.id}
              onClick={() => setCategory(category === c.id ? null : c.id)}
              numeral={c.numeral}
            >
              {tCat(c.id)}
            </Toggle>
          ))}
        </fieldset>

        {/* Each control carries an icon and a label, and below `sm` only the
            icon shows. The words are what made this row wrap to three lines
            on a phone — "With photographs" and "Most visited" are most of
            the width between them — and an icon with an `aria-label` says
            the same thing to a screen reader as the text did. */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 sm:gap-x-10 sm:gap-y-5">
          {/* One toggle, not two pills. "All places" was never a filter —
              it was the absence of one — and spending a control on it cost
              the row more than it was worth. */}
          <Pill
            on={photos === "only"}
            onClick={() => setPhotos(photos === "only" ? "all" : "only")}
            label={t("photographsOnly")}
            icon={
              <>
                <path d="M1 5.5h3L5.5 3h5L12 5.5h3v9H1z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <circle cx="8" cy="9.5" r="2.75" stroke="currentColor" strokeWidth="1.4" />
              </>
            }
          />

          <fieldset className="flex items-center gap-4 sm:gap-5">
            <legend className="sr-only">{t("sortLegend")}</legend>
            <span className="label hidden text-sandstone sm:inline">{t("sortLabel")}</span>
            {SORTS.map((s) => (
              <Pill
                key={s.id}
                on={sort === s.id}
                onClick={() => setSort(s.id)}
                label={t(s.label)}
                icon={s.icon}
              />
            ))}
          </fieldset>

          <div className="flex min-w-full flex-1 items-center gap-3 border-b border-sandstone/40 pb-1.5 focus-within:border-turmeric sm:min-w-[15rem]">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0 text-moss">
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              id="find"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("placeholder")}
              aria-label={t("searchAria")}
              className="w-full bg-transparent py-1.5 text-[0.9375rem] text-charcoal placeholder:text-charcoal/40 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* The filtered count stays — it is feedback on what you just did, and
          "showing 42" is the only way to know the filter caught anything.
          The unfiltered state no longer quotes a total: that number is a
          snapshot of one list, not a fact about the district. */}
      <p aria-live="polite" aria-atomic="true" className="label pt-8 text-moss">
        {shown === total ? t("allPlaces") : t("showingCount", { count: shown })}
      </p>

      <div className="mt-10">
        {shown === 0 && (
          <div className="py-16">
            <p className="font-serif text-[1.75rem] leading-tight text-forest">
              {photos === "only"
                ? t("noPhotographsHeading")
                : t("nothingMatchesHeading")}
            </p>
            <p className="mt-3 max-w-lg leading-relaxed text-charcoal/75">
              {photos === "only" ? t("noPhotographsBody") : t("nothingMatchesBody")}
            </p>
            <button
              type="button"
              onClick={photos === "only" ? () => setPhotos("all") : reset}
              className="label mt-6 inline-flex min-h-[44px] items-center gap-2 text-forest transition-colors hover:text-turmeric"
            >
              {photos === "only" ? t("showAllPlaces") : t("clearFilters")}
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
        aria-hidden="true"
        className={`label hidden tabular-nums transition-colors duration-500 sm:block ${on ? "text-turmeric" : "text-moss/60 group-hover:text-moss"}`}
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

/**
 * A filter control: icon always, words from `sm` up.
 *
 * `aria-label` carries the full wording at every size, so hiding the text
 * visually costs a screen reader nothing. `title` gives a pointer user the
 * same thing on hover — the icon alone is not self-evident on the sort
 * controls, and a tooltip is the cheapest way to say so.
 */
function Pill({
  on,
  onClick,
  label,
  icon,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      title={label}
      /* min-w-11 on phones: with the words hidden the button is only as wide
         as its 17px icon, which is under the 24px WCAG 2.5.8 minimum and a
         genuinely hard thing to hit. The label restores the width from `sm`. */
      className={`label flex min-h-[44px] min-w-11 items-center justify-center gap-2.5
                  transition-colors duration-500 sm:min-w-0 sm:justify-start ${
                    on ? "text-forest" : "text-charcoal/45 hover:text-moss"
                  }`}
    >
      <span
        className={`flex items-center gap-2.5 pb-1 ${
          on ? "border-b-2 border-turmeric" : "border-b-2 border-transparent"
        }`}
      >
        <svg width="17" height="17" viewBox="0 0 18 16" fill="none" aria-hidden="true" className="shrink-0">
          {icon}
        </svg>
        {/* `sm:block`, not `sm:inline`: this is a flex item, so `inline`
            would be blockified anyway and the class would be a lie. */}
        <span className="hidden sm:block">{label}</span>
      </span>
    </button>
  );
}
