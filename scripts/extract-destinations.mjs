/**
 * Extracts every destination from the Department of Tourism's official list
 * into `content/destinations.generated.ts`.
 *
 *   npm run content
 *
 * The PDF is a 30-page table: Sl.No | Taluk | Tourist Place | Category |
 * Description | Visitor Count. 101 rows across 13 taluks.
 *
 * WHY COORDINATES AND NOT TEXT
 * `pdftotext -layout` looks parseable but the columns shift between pages,
 * so fixed character offsets shear the text — descriptions come out with the
 * category spliced through them. `-bbox-layout` gives every word an x/y, so
 * rows cluster by y and columns by x, and the column boundaries are derived
 * from each page's own header row rather than hard-coded.
 *
 * This file is the assistant's knowledge base. A silent parse regression
 * would not break the build — it would quietly teach the chatbot wrong
 * things — so the script asserts hard and exits non-zero instead.
 */

import { writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PDF = path.join(ROOT, "Belagavi_District_New_Tourist_Places_English_Official (1).pdf");
const OUT = path.join(ROOT, "content", "destinations.generated.ts");

/** What the department's list should contain. Guards against a silent regression. */
const EXPECTED_ROWS = 101;

const TALUKS = new Set([
  "Belagavi", "Kittur", "Bailhongal", "Saundatti", "Gokak", "Khanapur",
  "Ramdurg", "Hukkeri", "Raibag", "Athani", "Kagwad", "Chikkodi", "Nippani",
]);

/** Fallback column boundaries, used only if a page has no header row. */
const FALLBACK = { taluk: 78, name: 125, cat: 211, desc: 271, vis: 452 };

const WORD = /<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="[\d.]+" yMax="[\d.]+">(.*?)<\/word>/gs;

function unescapeXml(s) {
  return s
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d))
    .replace(/&amp;/g, "&");
}

function wordsOf(pageXml) {
  const out = [];
  for (const m of pageXml.matchAll(WORD)) {
    const text = unescapeXml(m[3]).trim();
    if (text) out.push({ x: +m[1], y: +m[2], text });
  }
  return out;
}

/**
 * Column boundaries for one page, taken from its own header row.
 * Headers read: Sl. | Taluk | Tourist Place | Category | Description | Visitor
 *
 * The headings must be found on a single shared line, not as loose words.
 * Page 1 also carries the title "…List of Tourist Places (January 2024…)",
 * and matching the first "Tourist" anywhere on the page picks up the title's
 * copy at x≈324 instead of the column heading at x≈132 — which pushes the
 * name boundary right, folds four columns into one, and silently drops the
 * first four rows.
 */
function boundsFor(words) {
  // Group into visual lines, then take the line that carries the headings.
  const byLine = new Map();
  for (const w of words) {
    const key = Math.round(w.y * 2) / 2;
    if (!byLine.has(key)) byLine.set(key, []);
    byLine.get(key).push(w);
  }

  for (const line of byLine.values()) {
    const at = (t) => line.find((w) => w.text === t)?.x;
    const taluk = at("Taluk");
    const tourist = at("Tourist");
    const category = at("Category");
    const description = at("Description");
    if ([taluk, tourist, category, description].some((v) => v === undefined)) continue;

    // "Visitor" sits on its own line in this layout, so take it from the page
    // but only to the right of Description.
    const visitor = words
      .filter((w) => w.text === "Visitor" && w.x > description)
      .map((w) => w.x)
      .sort((a, b) => a - b)[0];

    return {
      taluk: taluk - 4,
      name: tourist - 4,
      cat: category - 4,
      desc: description - 4,
      vis: (visitor ?? FALLBACK.vis + 4) - 4,
    };
  }

  return FALLBACK;
}

function columnOf(x, b) {
  if (x < b.taluk) return "no";
  if (x < b.name) return "taluk";
  if (x < b.cat) return "name";
  if (x < b.desc) return "cat";
  if (x < b.vis) return "desc";
  return "vis";
}

const squash = (parts) => parts.join(" ").replace(/\s+/g, " ").trim();

/**
 * True for the table header and the document title, which repeat on every
 * page and are not data.
 */
const HEADER_CELLS = new Set([
  "Sl.", "No.", "Sl. No.", "Taluk", "Tourist", "Place", "Tourist Place",
  "Category", "Description", "Visitor", "Count", "Visitor Count",
]);

function isChrome(cells) {
  const values = Object.values(cells).map((v) => v.trim()).filter(Boolean);
  if (values.length === 0) return true;
  if (values.every((v) => HEADER_CELLS.has(v))) return true;
  const joined = values.join(" ");
  if (/DEPARTMENT OF TOURISM/i.test(joined)) return true;
  if (/List of Tourist Places/i.test(joined)) return true;
  // The photographs column heading is in Kannada.
  if (/\(Photographs\)/i.test(joined)) return true;
  return false;
}

function slugify(name, taluk) {
  const base = name
    .toLowerCase()
    .replace(/[''’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `${taluk.toLowerCase()}-unnamed`;
}

/** "2,33,487 (including 21 foreign visitors)" -> 233487. "Not Available" -> null. */
function parseVisitors(raw) {
  const m = raw.replace(/,/g, "").match(/\d{3,}/);
  return m ? Number(m[0]) : null;
}

async function main() {
  if (!existsSync(PDF)) {
    console.error(`\nSource PDF not found:\n  ${PDF}\n`);
    process.exit(1);
  }
  try {
    await run("pdftotext", ["-v"]);
  } catch {
    console.error("\npdftotext not found. Install poppler:  brew install poppler\n");
    process.exit(1);
  }

  const { stdout: xml } = await run(
    "pdftotext",
    ["-bbox-layout", PDF, "-"],
    { maxBuffer: 64 * 1024 * 1024 },
  );

  const pages = [...xml.matchAll(/<page width="[\d.]+" height="[\d.]+">(.*?)<\/page>/gs)].map(
    (m) => m[1],
  );
  if (pages.length === 0) {
    console.error("pdftotext produced no pages — is the PDF readable?");
    process.exit(1);
  }

  // Flatten every page into lines of {column -> text}, in reading order.
  const lines = [];
  for (const page of pages) {
    const words = wordsOf(page);
    const b = boundsFor(words);
    const byRow = new Map();
    for (const w of words) {
      // Words on one visual line share a y to within a fraction of a point.
      const key = Math.round(w.y * 2) / 2;
      if (!byRow.has(key)) byRow.set(key, new Map());
      const cols = byRow.get(key);
      const col = columnOf(w.x, b);
      if (!cols.has(col)) cols.set(col, []);
      cols.get(col).push(w);
    }
    for (const y of [...byRow.keys()].sort((p, q) => p - q)) {
      const cells = {};
      for (const [col, ws] of byRow.get(y)) {
        cells[col] = ws.sort((p, q) => p.x - q.x).map((w) => w.text).join(" ");
      }
      // The table header repeats on every page. Left in, its words get
      // appended to whichever row is mid-accumulation across the page break
      // — which is how "Gokak Falls" became "Gokak Falls Tourist Place".
      if (isChrome(cells)) continue;
      lines.push(cells);
    }
  }

  // A row begins where a bare Sl. number sits beside a known taluk.
  const rows = [];
  let cur = null;
  for (const cells of lines) {
    const no = (cells.no ?? "").trim();
    const taluk = (cells.taluk ?? "").trim();
    if (/^\d{1,2}$/.test(no) && TALUKS.has(taluk)) {
      if (cur) rows.push(cur);
      cur = { slNo: +no, taluk, name: [], cat: [], desc: [], vis: [] };
    }
    if (!cur) continue;
    for (const k of ["name", "cat", "desc", "vis"]) {
      if (cells[k]) cur[k].push(cells[k]);
    }
  }
  if (cur) rows.push(cur);

  const entries = rows.map((r) => {
    // The PDF wraps some names across lines with a dangling dash or comma;
    // "Sangolli Rayanna Rock Garden –" is one. Trim connectors off the ends.
    const name = squash(r.name).replace(/^[\s\u2013\u2014,:;-]+|[\s\u2013\u2014,:;-]+$/g, "");
    const description = squash(r.desc);
    const visitorsRaw = squash(r.vis);
    return {
      slug: slugify(name, r.taluk),
      slNo: r.slNo,
      taluk: r.taluk,
      name,
      officialCategory: squash(r.cat) || null,
      description,
      visitorCount: parseVisitors(visitorsRaw),
      visitorCountRaw: visitorsRaw || null,
    };
  });

  // ---- Assertions. This data becomes what the assistant believes. ----
  const problems = [];
  if (entries.length !== EXPECTED_ROWS) {
    problems.push(`expected ${EXPECTED_ROWS} rows, parsed ${entries.length}`);
  }
  for (const e of entries) {
    if (!e.name) problems.push(`row ${e.slNo} (${e.taluk}) has no name`);
    if (e.description.length < 25) {
      problems.push(`${e.name || `row ${e.slNo}`} (${e.taluk}): description too short — "${e.description}"`);
    }
  }
  const seen = new Map();
  for (const e of entries) {
    // Distinct places can share a name across taluks; disambiguate rather than drop.
    if (seen.has(e.slug)) {
      e.slug = `${e.slug}-${e.taluk.toLowerCase()}`;
      if (seen.has(e.slug)) problems.push(`duplicate slug after disambiguation: ${e.slug}`);
    }
    seen.set(e.slug, true);
  }
  if (problems.length) {
    console.error("\nExtraction failed:\n" + problems.map((p) => `  - ${p}`).join("\n") + "\n");
    process.exit(1);
  }

  entries.sort((a, b) => a.slug.localeCompare(b.slug, "en"));

  const body = entries
    .map(
      (e) => `  {
    slug: ${JSON.stringify(e.slug)},
    slNo: ${e.slNo},
    taluk: ${JSON.stringify(e.taluk)},
    name: ${JSON.stringify(e.name)},
    officialCategory: ${JSON.stringify(e.officialCategory)},
    description: ${JSON.stringify(e.description)},
    visitorCount: ${e.visitorCount === null ? "null" : e.visitorCount},
    visitorCountRaw: ${JSON.stringify(e.visitorCountRaw)},
  },`,
    )
    .join("\n");

  const file = `// GENERATED by scripts/extract-destinations.mjs — do not edit by hand.
// Run \`npm run content\` to regenerate.
//
// Every field is verbatim from the Department of Tourism's official list,
// "Belagavi District – List of Tourist Places (January 2024 to December 2024)".
// ${entries.length} destinations across ${new Set(entries.map((e) => e.taluk)).size} taluks.
//
// Sorted by slug so the file is byte-stable across runs — this text ends up in
// a cache-controlled system prompt, and any churn here would invalidate it.

export type OfficialDestination = {
  slug: string;
  /** Serial number within its taluk, as the department numbers them. */
  slNo: number;
  taluk: string;
  name: string;
  /** The department's own classification, e.g. "Heritage / Religious". */
  officialCategory: string | null;
  /** The department's description, verbatim. */
  description: string;
  /** Recorded visitors Jan–Dec 2024, or null where the list says Not Available. */
  visitorCount: number | null;
  /** The visitor cell as printed, which sometimes carries a note. */
  visitorCountRaw: string | null;
};

export const OFFICIAL_DESTINATIONS: OfficialDestination[] = [
${body}
];

export const OFFICIAL_BY_SLUG: Record<string, OfficialDestination> =
  Object.fromEntries(OFFICIAL_DESTINATIONS.map((d) => [d.slug, d]));

export const TALUKS: string[] = [
  ...new Set(OFFICIAL_DESTINATIONS.map((d) => d.taluk)),
].sort((a, b) => a.localeCompare(b, "en"));
`;

  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, file, "utf8");

  const byTaluk = entries.reduce((acc, e) => {
    acc[e.taluk] = (acc[e.taluk] ?? 0) + 1;
    return acc;
  }, {});
  const chars = entries.reduce((n, e) => n + e.description.length, 0);

  console.log(`\nExtracted ${entries.length} destinations across ${Object.keys(byTaluk).length} taluks:`);
  for (const [t, n] of Object.entries(byTaluk).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${t.padEnd(12)} ${String(n).padStart(3)}`);
  }
  console.log(`\n~${Math.round(chars / 4).toLocaleString("en")} tokens of description text`);
  console.log(`Wrote content/destinations.generated.ts\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
