/**
 * Pulls the photographs out of the department's PDF.
 *
 *   node scripts/extract-pdf-photos.mjs
 *
 * WHY THIS EXISTS. The official list has six columns, and the sixth is
 * `ಛಾಯಾಚಿತ್ರ (Photographs)` — one or two images per place, 109 in all.
 * `scripts/extract-destinations.mjs` reads the five text columns and ignores
 * this one, so for a long time the site showed 20 photographs out of 111
 * while the source had a picture for nearly every entry.
 *
 * MAPPING, AND WHY IT IS NOT POSITIONAL. Images do not sit 1:1 with rows —
 * seven of the thirty pages have a different image count from their row
 * count, because some places carry two photographs and some rows run over a
 * page break. Assigning the Nth image to the Nth row would therefore slide
 * out of alignment and print the wrong temple against a place name, which on
 * a government tourism site is worse than printing nothing.
 *
 * So each image is matched to the row whose vertical band contains it, and
 * the row is then identified by reading its **Tourist Place** cell and
 * slugifying it exactly as the text extractor does. A mapping only survives
 * if that slug is one of the 101 known destinations. The name is the
 * verification; the geometry is only how we find it.
 *
 * RESOLUTION. These are thumbnails — 225 to 735 px wide, averaging about
 * 500. They are good enough for a card and not good enough for a full-bleed
 * hero, so `content/destinations.ts` keeps them in a separate field from the
 * high-resolution photography in `photos/`. Ask the department for the
 * originals; they plainly exist.
 */

import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
  renameSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { OFFICIAL_DESTINATIONS } from "../content/destinations.generated.ts";

const PDF = "Belagavi_District_New_Tourist_Places_English_Official (1).pdf";
const OUT_DIR = "photos/_from-pdf";
const MAP_FILE = "content/pdf-photos.json";

/** Must match `slugify()` in scripts/extract-destinations.mjs. */
function slugify(name) {
  return name
    .toLowerCase()
    .replace(/['''’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const KNOWN = new Map(OFFICIAL_DESTINATIONS.map((d) => [d.slug, d]));
/** Slugs are suffixed with the taluk when two places share a name. */
const BY_BASE = new Map();
for (const d of OFFICIAL_DESTINATIONS) {
  const base = slugify(d.name);
  if (!BY_BASE.has(base)) BY_BASE.set(base, []);
  BY_BASE.get(base).push(d);
}

/**
 * `pdftohtml` writes every image it finds to disk as a side effect, even when
 * asked for XML on stdout and even when only the text is wanted — it dropped
 * 109 stray JPEGs beside package.json before this was noticed.
 *
 * Setting `cwd` alone does NOT fix it: the output path is derived from the
 * INPUT path, so an absolute PDF path puts the images next to the PDF. The
 * input has to live in the scratch directory, so the PDF is symlinked there
 * and referenced by its bare name.
 */
const SCRATCH = mkdtempSync(join(tmpdir(), "belagavi-pdfhtml-"));
const PDF_LINK = "src.pdf";
symlinkSync(resolve(PDF), join(SCRATCH, PDF_LINK));

function pageXml(page) {
  return execFileSync(
    "pdftohtml",
    ["-xml", "-f", String(page), "-l", String(page), "-stdout", PDF_LINK],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, cwd: SCRATCH },
  );
}

const TEXT = /<text top="(\d+)" left="(\d+)" width="(\d+)" height="(\d+)"[^>]*>(.*?)<\/text>/g;
const IMAGE = /<image top="(-?\d+)" left="(-?\d+)" width="(\d+)" height="(\d+)"[^>]*\/>/g;

function strip(html) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#160;|&nbsp;/g, " ")
    .trim();
}

function parsePage(page) {
  const xml = pageXml(page);
  const texts = [];
  for (const m of xml.matchAll(TEXT)) {
    const t = strip(m[5]);
    if (t) texts.push({ top: +m[1], left: +m[2], width: +m[3], height: +m[4], text: t });
  }
  const images = [];
  for (const m of xml.matchAll(IMAGE)) {
    images.push({ top: +m[1], left: +m[2], width: +m[3], height: +m[4] });
  }
  return { texts, images };
}

/**
 * Column boundaries, read off this page's own header line.
 *
 * Taken from the header rather than hard-coded because the table shifts
 * between pages — the same reason the text extractor derives its columns per
 * page instead of using fixed offsets.
 */
function columns(texts) {
  const find = (label) => texts.find((t) => t.text.replace(/\s+/g, " ").startsWith(label));
  const place = find("Tourist Place");
  const category = find("Category");
  const visitor = find("Visitor");
  return {
    placeLeft: place ? place.left : 198,
    placeRight: category ? category.left : 322,
    // Anything to the right of the Visitor Count column is a photograph.
    photoLeft: visitor ? visitor.left + 40 : 730,
  };
}

const pages = Number(
  execFileSync("pdfinfo", [PDF], { encoding: "utf8" }).match(/^Pages:\s+(\d+)/m)[1],
);

// ── Pass 1: rows and their vertical bands, page by page ──────────────────
const rows = []; // { page, top, bottom, name, slug }
let carry = null; // a row whose photographs spill onto the next page

for (let p = 1; p <= pages; p++) {
  const { texts, images } = parsePage(p);
  const col = columns(texts);

  // The Sl.No column is the leftmost; its numeric cells start each row.
  const starts = texts
    .filter((t) => t.left < col.placeLeft - 80 && /^\d{1,3}$/.test(t.text))
    .sort((a, b) => a.top - b.top);

  const pageRows = starts.map((s, i) => ({
    page: p,
    top: s.top,
    bottom: i + 1 < starts.length ? starts[i + 1].top : Infinity,
  }));

  for (const r of pageRows) {
    const cells = texts
      .filter(
        (t) =>
          t.left >= col.placeLeft - 12 &&
          t.left < col.placeRight - 6 &&
          t.top >= r.top - 10 &&
          t.top < r.bottom - 6,
      )
      .sort((a, b) => a.top - b.top || a.left - b.left);
    r.name = cells.map((c) => c.text).join(" ").replace(/\s+/g, " ").trim();
    r.images = [];
  }

  // Photographs, assigned to the row band holding their vertical centre.
  const photos = images.filter((im) => im.left >= col.photoLeft);
  for (const im of photos) {
    const mid = im.top + im.height / 2;
    const row = pageRows.find((r) => mid >= r.top - 12 && mid < r.bottom);
    if (row) row.images.push(im);
    else if (carry) carry.images.push(im); // above the first row: previous page
  }

  rows.push(...pageRows);
  if (pageRows.length) carry = pageRows[pageRows.length - 1];
}

// ── Pass 2: identify each row by name ────────────────────────────────────
const resolved = [];
const unmatched = [];
for (const r of rows) {
  if (!r.name) {
    unmatched.push({ page: r.page, reason: "no name cell", images: r.images.length });
    continue;
  }
  const base = slugify(r.name);
  let slug = null;
  if (KNOWN.has(base)) slug = base;
  else {
    const candidates = BY_BASE.get(base) ?? [];
    if (candidates.length === 1) slug = candidates[0].slug;
  }
  // A cell that wraps across lines can come back with its words reordered
  // ("– Kittur Bailhongal Rani Chennamma Samadhi"). Fall back to comparing
  // the set of words, which is still a name match rather than a positional
  // guess — and only when exactly one destination matches.
  if (!slug) {
    const key = [...new Set(base.split("-").filter(Boolean))].sort().join("-");
    const hits = OFFICIAL_DESTINATIONS.filter(
      (d) =>
        [...new Set(slugify(d.name).split("-").filter(Boolean))].sort().join("-") === key,
    );
    if (hits.length === 1) slug = hits[0].slug;
  }
  if (!slug) {
    unmatched.push({ page: r.page, name: r.name, images: r.images.length });
    continue;
  }
  resolved.push({ ...r, slug });
}

// ── Pass 3: extract, then keep only the images we could place ────────────
const tmp = `${OUT_DIR}/.tmp`;
rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
execFileSync("pdfimages", ["-j", "-p", PDF, join(tmp, "pg")], { stdio: "inherit" });

// `pdfimages` numbers images per page in the same order pdftohtml lists them.
const byPage = new Map();
for (const f of readdirSync(tmp).sort()) {
  const m = f.match(/^pg-(\d+)-(\d+)\.(jpg|png|ppm|pbm)$/);
  if (!m) continue;
  const p = Number(m[1]);
  if (!byPage.has(p)) byPage.set(p, []);
  byPage.get(p).push(f);
}

const mapping = {};
let written = 0;
for (const r of resolved) {
  if (!r.images.length) continue;
  const files = byPage.get(r.page) ?? [];
  const { images: all } = parsePage(r.page);
  const out = [];
  r.images.forEach((im, n) => {
    const idx = all.findIndex((a) => a.top === im.top && a.left === im.left);
    const src = files[idx];
    if (!src) return;
    const name = r.images.length > 1 ? `${r.slug}-${n + 1}.jpg` : `${r.slug}.jpg`;
    renameSync(join(tmp, src), join(OUT_DIR, name));
    out.push(name);
    written++;
  });
  if (out.length) {
    const d = KNOWN.get(r.slug);
    // Name and taluk travel with the mapping so the media manifest — which
    // runs under plain node — does not have to import a TypeScript module.
    mapping[r.slug] = { name: d?.name ?? r.slug, taluk: d?.taluk ?? null, files: out };
  }
}
rmSync(tmp, { recursive: true, force: true });

writeFileSync(MAP_FILE, `${JSON.stringify(mapping, null, 2)}\n`);

// ── Report ───────────────────────────────────────────────────────────────
const covered = Object.keys(mapping).length;
console.log(`\nrows found          ${rows.length}`);
console.log(`rows identified     ${resolved.length}`);
console.log(`destinations with a photograph  ${covered} of ${OFFICIAL_DESTINATIONS.length}`);
console.log(`images written      ${written}`);
rmSync(SCRATCH, { recursive: true, force: true });

console.log(`wrote ${MAP_FILE} and ${OUT_DIR}/`);

if (unmatched.length) {
  console.log(`\nunidentified rows (${unmatched.length}) — these keep their plaque:`);
  for (const u of unmatched) console.log(`  p${u.page} ${u.name ?? u.reason} (${u.images} images)`);
}

const missing = OFFICIAL_DESTINATIONS.filter((d) => !mapping[d.slug]);
if (missing.length) {
  console.log(`\nno photograph found (${missing.length}):`);
  for (const d of missing.slice(0, 20)) console.log(`  ${d.slug}`);
  if (missing.length > 20) console.log(`  …and ${missing.length - 20} more`);
}
