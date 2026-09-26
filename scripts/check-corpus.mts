/**
 * Guards the property prompt caching depends on: buildCorpus() must return
 * byte-identical output every time. A single changed byte invalidates the
 * cached prefix for every visitor, and it fails silently — as a 0% cache hit
 * rate, not an error. So it gets a test.
 *
 *   node --experimental-strip-types scripts/check-corpus.mts
 *
 * Two separate properties are checked, and they fail differently:
 *
 *  1. DETERMINISM — five runs in one process must agree. Catches
 *     `Object.keys` order, `Date.now()`, anything non-pure.
 *  2. STABILITY — the output must still match GOLDEN_SHA256 below. Catches
 *     the other half: a refactor that is perfectly deterministic and also
 *     quietly changes the bytes, which costs every visitor one full
 *     cold-cache request after deploy. Determinism alone never sees this.
 *
 * When a corpus change is intended, re-run, paste the printed hash into
 * GOLDEN_SHA256, and say in the commit message why the cache is being
 * invalidated.
 */
import { createHash } from "node:crypto";
import { buildCorpus } from "../lib/corpus.ts";

/** Updated 2026-09-19: stripped U+F0B7 private-use bullets from one
 *  officialCategory. See cleanOfficialCategory() in content/destinations.ts. */
// Updated 2026-09-25: the "Temples" category was renamed "Religious
// Places", and `lib/corpus.ts` prints the category labels, so the corpus
// text changed. One cache miss, then it warms again.
const GOLDEN_SHA256 = "d5f705e8355b01a617837af40c0a76273f34906ee5c8ec91f655de7963c8e86f";

const runs = Array.from({ length: 5 }, () => buildCorpus());
const hashes = [...new Set(runs.map((r) => createHash("sha256").update(r).digest("hex")))];

const corpus = runs[0];
// Rough token estimate: ~4 chars per token for English prose.
const approxTokens = Math.round(corpus.length / 4);

console.log(`corpus: ${corpus.length} chars, ~${approxTokens} tokens`);
console.log(`distinct hashes across 5 runs: ${hashes.length}`);

if (hashes.length !== 1) {
  console.error("FAIL — buildCorpus() is not deterministic. Prompt caching would never hit.");
  process.exit(1);
}
if (/\d{4}-\d{2}-\d{2}T/.test(corpus)) {
  console.error("FAIL — corpus contains an ISO timestamp.");
  process.exit(1);
}
if (/[\uE000-\uF8FF]/u.test(corpus)) {
  console.error("FAIL — corpus contains private-use characters from the PDF.");
  process.exit(1);
}
if (hashes[0] !== GOLDEN_SHA256) {
  console.error(
    `FAIL — the corpus changed.\n` +
      `  expected ${GOLDEN_SHA256}\n` +
      `  actual   ${hashes[0]}\n` +
      `Every visitor pays one full cold-cache request after this deploys.\n` +
      `If that is intended, update GOLDEN_SHA256 and note why in the commit.`,
  );
  process.exit(1);
}
console.log("PASS — deterministic, stable, no timestamps, no private-use chars.");
console.log(`\n--- first 420 chars ---\n${corpus.slice(0, 420)}`);
