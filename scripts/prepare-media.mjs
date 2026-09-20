/**
 * Media pipeline.
 *
 * Reads the curated list in `media-manifest.mjs`, emits responsive AVIF + WebP
 * derivatives into `public/media/`, and writes a typed manifest to
 * `content/media.generated.ts`.
 *
 * Source photographs are 8064x4536 drone frames up to 38 MB. Nothing in
 * `photos/` is ever modified — everything here is read-only against the
 * originals.
 *
 *   npm run media          images, patterns and the logo
 *   npm run media:video    hero background video (separate script)
 */

import { mkdir, writeFile, stat, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import {
  HERO,
  EXPERIENCES,
  BANDS,
  FEATURES,
  OFFICIAL_PHOTOS,
  PUBLICATION_COVERS,
} from "./media-manifest.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "media");

const WIDTHS = [640, 1280, 1920, 2560];
const TILE_WIDTHS = [640, 1280, 1920];
/** The department's own photographs are thumbnails; this is their ceiling. */
const PDF_WIDTHS = [320, 640];

/**
 * Quality falls as width rises. A 2560px derivative is only ever served to a
 * high-density display, where it is drawn at roughly half its pixel size — so
 * it tolerates far more compression than the 640px one, which may be shown
 * 1:1 on a phone. Flat quality across widths makes the large files needlessly
 * heavy; these aerials are detailed enough that it showed up as ~660 KB heroes.
 */
const QUALITY = {
  640: { avif: 70, webp: 78 },
  1280: { avif: 58, webp: 70 },
  1920: { avif: 48, webp: 62 },
  2560: { avif: 40, webp: 55 },
};
const EFFORT = 6;

/** 24px inline preview so tiles never flash empty on slow connections. */
async function blurPlaceholder(input) {
  const buf = await sharp(input)
    .resize(24, null, { fit: "inside" })
    .webp({ quality: 40 })
    .toBuffer();
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

async function processImage(entry, widths, group) {
  const abs = path.join(ROOT, entry.src);
  if (!existsSync(abs)) {
    console.warn(`  ! MISSING  ${entry.slug} -> ${entry.src}`);
    return null;
  }

  const dir = path.join(OUT, group, entry.slug);
  await mkdir(dir, { recursive: true });

  const image = sharp(abs, { limitInputPixels: false });
  const meta = await image.metadata();
  const usable = widths.filter((w) => w <= meta.width);
  if (usable.length === 0) usable.push(meta.width);
  // The PDF photographs are 225–735px, below the bottom of the normal
  // ladder. Keep their native width too, so a 500px source is not served as
  // a 320px file in a 460px slot. No effect on the `photos/` originals,
  // which are all larger than the ladder's top.
  else if (usable[usable.length - 1] < meta.width && meta.width < Math.max(...widths)) {
    usable.push(meta.width);
  }

  let largest = 0;
  for (const w of usable) {
    const q = QUALITY[w] ?? QUALITY[2560];
    const resized = sharp(abs, { limitInputPixels: false }).resize(w, null, {
      fit: "inside",
      withoutEnlargement: true,
    });
    await Promise.all([
      resized.clone().avif({ quality: q.avif, effort: EFFORT }).toFile(path.join(dir, `${w}.avif`)),
      resized.clone().webp({ quality: q.webp, effort: EFFORT }).toFile(path.join(dir, `${w}.webp`)),
    ]);
    const [a, b] = await Promise.all([
      stat(path.join(dir, `${w}.avif`)),
      stat(path.join(dir, `${w}.webp`)),
    ]);
    largest = Math.max(largest, Math.min(a.size, b.size));
  }

  const blurDataURL = await blurPlaceholder(abs);

  console.log(
    `  ${entry.slug.padEnd(18)} ${String(meta.width).padStart(5)}x${meta.height}` +
      `  ->  ${usable.length} widths, largest (best fmt) ${(largest / 1024).toFixed(0)} KB`,
  );

  return {
    slug: entry.slug,
    alt: entry.alt,
    group,
    width: meta.width,
    height: meta.height,
    aspectRatio: +(meta.width / meta.height).toFixed(4),
    widths: usable,
    blurDataURL,
  };
}

/** Patterns are ivory line art on transparency — keep PNG, just shrink. */
async function processPatterns() {
  const src = path.join(ROOT, "Patterns");
  if (!existsSync(src)) return [];
  const dest = path.join(ROOT, "public", "patterns");
  await mkdir(dest, { recursive: true });

  const files = (await readdir(src)).filter((f) => f.toLowerCase().endsWith(".png")).sort();
  const names = [];
  for (const file of files) {
    const n = file.match(/(\d+)/)?.[1];
    if (!n) continue;
    const out = `pattern-${n}.png`;
    await sharp(path.join(src, file))
      .resize(800, 800, { fit: "inside" })
      .png({ compressionLevel: 9, palette: true })
      .toFile(path.join(dest, out));
    names.push(out);
  }
  console.log(`  ${names.length} patterns -> public/patterns/`);
  return names;
}

/**
 * The official Karnataka Tourism logo.
 *
 * Emitted at 1x and 2x, never recoloured or cropped — the department's mark is
 * used exactly as supplied. Its "Department of Tourism" line is near-black, so
 * the nav sits it on an ivory plate rather than inverting it.
 */
async function processLogo() {
  const src = path.join(ROOT, "karnataka toursim logo.png");
  if (!existsSync(src)) {
    console.warn("  ! MISSING karnataka toursim logo.png");
    return false;
  }
  const dest = path.join(ROOT, "public", "brand");
  await mkdir(dest, { recursive: true });

  for (const [name, w] of [["logo.png", 460], ["logo@2x.png", 920]]) {
    await sharp(src)
      .resize(w, null, { fit: "inside", withoutEnlargement: true })
      .png({ compressionLevel: 9 })
      .toFile(path.join(dest, name));
  }
  const { size } = await stat(path.join(dest, "logo.png"));
  console.log(`  logo.png + @2x -> public/brand/ (${(size / 1024).toFixed(0)} KB at 1x)`);
  return true;
}

function serialise(images, patterns) {
  // Sorted by slug so the generated file is byte-stable across runs — a churning
  // generated file would show up as noise in every diff.
  const sorted = [...images].sort((a, b) => a.slug.localeCompare(b.slug));

  const body = sorted
    .map(
      (m) => `  ${JSON.stringify(m.slug)}: {
    slug: ${JSON.stringify(m.slug)},
    alt: ${JSON.stringify(m.alt)},
    group: ${JSON.stringify(m.group)},
    width: ${m.width},
    height: ${m.height},
    aspectRatio: ${m.aspectRatio},
    widths: [${m.widths.join(", ")}],
    blurDataURL: ${JSON.stringify(m.blurDataURL)},
  },`,
    )
    .join("\n");

  return `// GENERATED by scripts/prepare-media.mjs — do not edit by hand.
// Run \`npm run media\` to regenerate.

export type MediaAsset = {
  slug: string;
  alt: string;
  group: "hero" | "experiences" | "bands" | "features" | "official" | "publications";
  width: number;
  height: number;
  aspectRatio: number;
  widths: number[];
  blurDataURL: string;
};

export const MEDIA: Record<string, MediaAsset> = {
${body}
};

export const PATTERNS = [${patterns.map((p) => JSON.stringify(p)).join(", ")}] as const;

/** Build a srcset string for one asset in the given format. */
export function srcSet(asset: MediaAsset, format: "avif" | "webp"): string {
  return asset.widths
    .map((w) => \`/media/\${asset.group}/\${asset.slug}/\${w}.\${format} \${w}w\`)
    .join(", ");
}

/** Largest available derivative — used as the <img> src fallback. */
export function largestSrc(asset: MediaAsset, format: "avif" | "webp" = "webp"): string {
  const w = asset.widths[asset.widths.length - 1];
  return \`/media/\${asset.group}/\${asset.slug}/\${w}.\${format}\`;
}
`;
}

async function main() {
  console.log("\nHero frames");
  const hero = [];
  for (const e of HERO) {
    const r = await processImage(e, WIDTHS, "hero");
    if (r) hero.push(r);
  }

  console.log("\nExperience tiles");
  const tiles = [];
  for (const e of EXPERIENCES) {
    const r = await processImage(e, TILE_WIDTHS, "experiences");
    if (r) tiles.push(r);
  }

  console.log("\nSection bands");
  const bands = [];
  for (const e of BANDS) {
    const r = await processImage(e, WIDTHS, "bands");
    if (r) bands.push(r);
  }

  console.log("\nFeatures");
  const features = [];
  for (const e of FEATURES) {
    const r = await processImage(e, TILE_WIDTHS, "features");
    if (r) features.push(r);
  }

  console.log("\nDepartment photographs (from the official PDF)");
  const official = [];
  for (const e of OFFICIAL_PHOTOS) {
    const r = await processImage(e, PDF_WIDTHS, "official");
    if (r) official.push(r);
  }

  console.log("\nPublication covers");
  const publications = [];
  for (const e of PUBLICATION_COVERS) {
    const r = await processImage(e, TILE_WIDTHS, "publications");
    if (r) publications.push(r);
  }

  console.log("\nPatterns");
  const patterns = await processPatterns();

  console.log("\nBrand");
  await processLogo();

  const manifest = path.join(ROOT, "content", "media.generated.ts");
  await mkdir(path.dirname(manifest), { recursive: true });
  await writeFile(
    manifest,
    serialise([...hero, ...tiles, ...bands, ...features, ...official, ...publications], patterns),
    "utf8",
  );

  console.log(
    `\nWrote content/media.generated.ts — ${hero.length} hero, ${tiles.length} tiles, ` +
      `${bands.length} bands, ${features.length} features, ` +
      `${official.length} department photographs, ${patterns.length} patterns.\n`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
