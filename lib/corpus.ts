import { DESTINATIONS, CATEGORIES, type Destination } from "../content/destinations.ts";

/**
 * Serialises the district content into the block that will become Ask
 * Belagavi's system prompt in phase 2.
 *
 * Why this exists before the chatbot does: the whole corpus is small enough
 * to sit in the model's context window, so it goes in the system prompt under
 * `cache_control` rather than through a retrieval pipeline. That only pays off
 * if the string is byte-identical between requests — prompt caching is a
 * prefix match, and a single changed byte invalidates the cache for every
 * visitor.
 *
 * So: sorted keys, fixed field order, no timestamps, no randomness, no
 * `Object.keys` iteration order dependence. `buildCorpus()` called twice must
 * return the same string. There's a test for exactly that in
 * `scripts/check-corpus.mts`.
 */

function renderDestination(d: Destination): string {
  const lines: string[] = [`## ${d.name}`];

  lines.push(`slug: ${d.slug}`);
  lines.push(`category: ${d.category}`);
  if (d.taluk) lines.push(`taluk: ${d.taluk}`);
  if (d.officialCategory) lines.push(`official classification: ${d.officialCategory}`);
  if (d.annualVisitors !== null) {
    lines.push(`recorded visitors (Jan–Dec 2024): ${d.annualVisitors.toLocaleString("en-IN")}`);
  }
  lines.push(`summary: ${d.summary}`);
  if (d.history) lines.push(`history: ${d.history}`);

  if (!d.sourced) {
    lines.push(
      "NOTE: this place is not in the Department of Tourism's 2024 list. " +
        "Only the summary above is known. Do not state timings, fees, dates or " +
        "history for it — say that the detail is not yet confirmed.",
    );
  }

  return lines.join("\n");
}

/**
 * The full knowledge block. Deterministic: same input, same bytes, always.
 */
export function buildCorpus(): string {
  const header = [
    "# Belagavi District — Tourism Reference",
    "",
    "Source: Department of Tourism, Belagavi District — List of Tourist Places",
    "(January 2024 to December 2024). Entries flagged as not being in that list",
    "carry only an observational summary.",
    "",
    `Categories: ${CATEGORIES.map((c) => c.label).join(", ")}.`,
  ].join("\n");

  // Sorted by slug rather than array order, so reordering the source file
  // doesn't silently invalidate every cached prefix.
  const body = [...DESTINATIONS]
    .sort((a, b) => a.slug.localeCompare(b.slug, "en"))
    .map(renderDestination)
    .join("\n\n");

  return `${header}\n\n${body}\n`;
}
