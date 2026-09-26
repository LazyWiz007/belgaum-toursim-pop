/**
 * Matches the department's YouTube videos to destinations.
 *
 *   npx tsx scripts/match-youtube.mts <videos.json>
 *
 * Reads a list of `{id, title}` scraped from the channel and proposes a
 * destination slug for each, writing the result for a human to review.
 *
 * ── THIS PROPOSES. IT DOES NOT DECIDE ───────────────────────────────────
 *
 * The output is a REVIEW file, not the shipped mapping. Title matching on
 * place names is exactly where a plausible-looking wrong answer hides: a
 * first pass at this matched "Chachadi Fort" to the village of Adi, purely
 * because "adi" is a substring of "Chachadi". That video would then have sat
 * on the wrong place's page looking entirely normal.
 *
 * So: substring containment is not used, every proposal carries its score and
 * its runner-up, and anything below the confidence floor is reported as
 * unmatched rather than guessed at.
 *
 * It reuses `buildSearchIndex()` rather than a second list of spellings. That
 * index already carries the district's alias table — Savadatti/Saundatti,
 * Yellur/Rajahamsagad, Renuka/Yellamma — which is the whole difficulty here,
 * and keeping one copy means a spelling fixed for search is fixed for this
 * too.
 */

import { readFileSync, writeFileSync } from "node:fs";
import MiniSearch from "minisearch";
import { buildSearchIndex } from "@/lib/search-index";

type Video = { id: string; title: string; duration?: string | null };

/**
 * The place name, without the channel's title furniture.
 *
 * Titles run "<Place> - Belagavi, Karnataka | Belagavi Tourism Official",
 * with several variations: "in Belagavi, Karnataka", "Historic Temple in
 * Belagavi Karnataka", and a few with no suffix at all.
 */
function placeOf(title: string): string {
  return title
    .split("|")[0]
    .replace(/\b(?:in|near|of)\s+Belagavi\b.*$/i, "")
    .replace(/[-,]\s*Belagavi\b.*$/i, "")
    .replace(/\bBelagavi\b,?\s*Karnataka\b/i, "")
    .replace(/\s*[-–—,]\s*$/, "")
    .trim();
}

function main() {
  const src = process.argv[2];
  if (!src) {
    console.error("usage: npx tsx scripts/match-youtube.mts <videos.json>");
    process.exit(1);
  }
  const videos: Video[] = JSON.parse(readFileSync(src, "utf8"));
  const docs = buildSearchIndex().filter((d) => d.group === "Places");

  const mini = new MiniSearch({
    fields: ["title", "alt", "context"],
    storeFields: ["title", "href", "id"],
    searchOptions: { prefix: true, fuzzy: 0.2, boost: { title: 4, alt: 3 } },
  });
  mini.addAll(docs);

  /** Normalised for an exact-name comparison. */
  const norm = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  /** A leading article is not part of a name: "The Western Ghats". */
  const bare = (s: string) => norm(s).replace(/^the /, "");
  const byName = new Map(docs.map((d) => [bare(d.title), d]));

  /**
   * Alias lookup, by PHRASE not by word.
   *
   * `alt` holds a run of spellings — "yellur gadh yellur fort" — and
   * splitting it on spaces would index "fort" on its own, which would then
   * match any fort in the district. A place matches only when its whole name
   * appears as a contiguous phrase in that run.
   */
  const aliasHit = (n: string) =>
    docs.find((d) => d.alt && ` ${norm(d.alt)} `.includes(` ${n} `)) ?? null;

  const rows = videos.map((v) => {
    const place = placeOf(v.title);
    const n = norm(place);
    const hits = mini.search(place) as unknown as {
      id: string;
      title: string;
      score: number;
    }[];
    const top = hits[0];

    /**
     * ONLY an exact name or an exact alias is accepted. Fuzzy search runs,
     * but only to suggest a candidate for a human to look at.
     *
     * A "decisive lead" rule was tried and rejected. It let through "Shri
     * Mayakka Devi Temple" -> "Sri Mavuli Devi Temple, Kankumbi" at 107
     * against a runner-up of 17 — a six-fold lead, and wrong: Mayakka Devi is
     * at Chinchali. The words "Devi Temple" carried the score. There is no
     * threshold that separates that from a real match, because the failure
     * mode is not a weak score, it is a strong score for the wrong reason.
     */
    const chosen = byName.get(n.replace(/^the /, "")) ?? aliasHit(n) ?? null;
    return {
      id: v.id,
      title: v.title,
      place,
      slug: chosen ? chosen.id.replace("place:", "") : null,
      dest: chosen ? chosen.title : null,
      /** Fuzzy's best guess. Advisory only — never written to the mapping. */
      suggestion: top?.title ?? null,
      score: top ? +top.score.toFixed(1) : 0,
      runnerUp: hits[1] ? `${hits[1].title} (${hits[1].score.toFixed(1)})` : null,
    };
  });

  const matched = rows.filter((r) => r.slug);
  const unmatched = rows.filter((r) => !r.slug);
  writeFileSync(
    "content/youtube-review.json",
    `${JSON.stringify({ matched, unmatched }, null, 2)}\n`,
  );

  console.log(`${videos.length} videos → ${matched.length} proposed, ${unmatched.length} unmatched`);
  console.log(`\nPROPOSED (review every one):`);
  for (const r of matched) {
    console.log(
      `  ${r.place.padEnd(40)} -> ${String(r.dest).padEnd(28)} ${String(r.score).padStart(5)}` +
        (r.runnerUp ? `   next: ${r.runnerUp}` : ""),
    );
  }
  console.log(`\nNEEDS A HUMAN — fuzzy suggestion only, do NOT ship unreviewed:`);
  for (const r of unmatched) {
    const g = r.runnerUp ? `${r.suggestion} (${r.score})  next: ${r.runnerUp}` : `${r.suggestion} (${r.score})`;
    console.log(`  ${r.place.padEnd(40)} ?? ${g}`);
  }
}

main();
