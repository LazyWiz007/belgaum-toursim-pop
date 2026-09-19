/**
 * Hero video pipeline.
 *
 *   npm run media:video
 *
 * The source clips are 4K, 60-83 seconds, and 174-722 MB each — roughly
 * 1.9 GB for the five. Nothing close to that can go on a landing page, so
 * each one is cut down to a short, silent, looping background:
 *
 *  - The first 10 seconds are dropped at encode time rather than by seeking
 *    on playback. Seeking would still download the skipped portion; trimming
 *    means the browser never fetches it.
 *  - 20 seconds is kept. A hero background loops, so beyond that the visitor
 *    is paying for footage they will rarely reach.
 *  - Two widths, so phones are not sent a 1920px file.
 *  - Audio is stripped. A muted track is bytes nobody hears, and autoplay
 *    requires muted anyway.
 *  - A poster frame is taken from the first kept frame, so the slide paints
 *    instantly instead of showing black while the video buffers.
 *
 * ffmpeg is required (`brew install ffmpeg`).
 */

import { mkdir, stat, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HERO_VIDEO } from "./media-manifest.mjs";

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "media", "video");

/** Seconds dropped from the head of every clip. */
const SKIP = 10;
/** Seconds kept. */
const KEEP = 20;

const RENDITIONS = [
  { name: "1920", width: 1920, crf: 30 },
  { name: "1280", width: 1280, crf: 31 },
];

async function haveFfmpeg() {
  try {
    await run("ffmpeg", ["-version"]);
    return true;
  } catch {
    return false;
  }
}

/** The source folders shuffle around; find the clip by filename. */
async function findSource(file) {
  const base = path.join(ROOT, "bmgtrsm ALL videos");
  if (!existsSync(base)) return null;
  for (const dir of await readdir(base)) {
    const candidate = path.join(base, dir, file);
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1);

async function main() {
  if (!(await haveFfmpeg())) {
    console.error("\nffmpeg not found. Install it with:  brew install ffmpeg\n");
    process.exit(1);
  }

  await mkdir(OUT, { recursive: true });
  console.log(`\nHero video — dropping ${SKIP}s, keeping ${KEEP}s, no audio\n`);

  for (const entry of HERO_VIDEO) {
    const src = await findSource(entry.file);
    if (!src) {
      console.warn(`  ! MISSING  ${entry.slug} -> ${entry.file}`);
      continue;
    }

    const sizes = [];
    for (const r of RENDITIONS) {
      const dest = path.join(OUT, `${entry.slug}-${r.name}.mp4`);
      // -ss before -i seeks on keyframes, which is fast and accurate enough
      // for a background loop.
      await run("ffmpeg", [
        "-y",
        "-ss", String(SKIP),
        "-i", src,
        "-t", String(KEEP),
        "-an",
        "-vf", `scale=${r.width}:-2`,
        "-c:v", "libx264",
        "-preset", "slow",
        "-crf", String(r.crf),
        "-profile:v", "high",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        dest,
      ]);
      const { size } = await stat(dest);
      sizes.push(`${r.name}w ${mb(size)} MB`);
    }

    const poster = path.join(OUT, `${entry.slug}-poster.jpg`);
    await run("ffmpeg", [
      "-y",
      "-ss", String(SKIP),
      "-i", src,
      "-frames:v", "1",
      "-vf", "scale=1600:-2",
      "-q:v", "6",
      poster,
    ]);
    const { size: posterSize } = await stat(poster);

    console.log(
      `  ${entry.slug.padEnd(16)} ${sizes.join(", ")}, poster ${mb(posterSize)} MB`,
    );
  }

  console.log("\nDone. Files are in public/media/video/.\n");
}

main().catch((err) => {
  console.error(err.stderr?.toString?.() ?? err);
  process.exit(1);
});
