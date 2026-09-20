import { cardImage, type Destination } from "@/content/destinations";
import { DestinationCard } from "./DestinationCard";

/**
 * The grid of destinations, server-rendered with everything the client-side
 * filter needs already attached.
 *
 * Both sort orders are computed here rather than in the browser: the filter
 * then only has to write `style.order`, and a no-JS visitor still gets the
 * full list in a sensible order.
 *
 * This renders OUTSIDE the filter's Suspense boundary, and that is
 * load-bearing. `ExploreFilters` needs `useSearchParams()`, which forces a
 * boundary, and in a production build Next prerenders the *fallback* inside
 * one — so when the grid was a child of the filter, the static HTML shipped
 * an empty placeholder and all 111 cards existed only after hydration. Dev
 * renders it eagerly and hides the problem.
 *
 * `data-text` is the search haystack. It holds name, taluk and summary —
 * never `history`, which is 24 KB across 111 entries and is not displayed on
 * this page.
 */
export function DestinationGrid({
  id,
  destinations,
}: {
  /** So `ExploreFilters` can find this grid without owning it. */
  id: string;
  destinations: Destination[];
}) {
  const byName = [...destinations].sort((a, b) => a.name.localeCompare(b.name, "en"));
  const nameRank = new Map(byName.map((d, i) => [d.slug, i]));

  // Places with no recorded figure sort last rather than as zero — they are
  // unmeasured, not unvisited.
  const byVisitors = [...destinations].sort((a, b) => {
    if (a.annualVisitors === null && b.annualVisitors === null) {
      return a.name.localeCompare(b.name, "en");
    }
    if (a.annualVisitors === null) return 1;
    if (b.annualVisitors === null) return -1;
    return b.annualVisitors - a.annualVisitors;
  });
  const visitorRankOf = new Map(byVisitors.map((d, i) => [d.slug, i]));

  return (
    <ul
      id={id}
      className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-7 sm:gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {byName.map((d, i) => (
        <li
          key={d.slug}
          data-place
          data-category={d.category}
          data-photo={cardImage(d) ? "1" : "0"}
          data-taluk={d.taluk ?? ""}
          data-arank={nameRank.get(d.slug)}
          data-vrank={visitorRankOf.get(d.slug)}
          data-text={`${d.name} ${d.taluk ?? ""} ${d.summary}`.toLowerCase()}
        >
          <DestinationCard destination={d} index={i} />
        </li>
      ))}
    </ul>
  );
}
