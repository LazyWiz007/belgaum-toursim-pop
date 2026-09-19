import { MEDIA } from "@/content/media.generated";

/**
 * Open Graph image URLs, built from the media manifest.
 *
 * The derivative paths follow the same `/media/{group}/{slug}/{w}.{fmt}`
 * shape that `srcSet()` builds, but the helper lives here rather than in
 * `content/media.generated.ts` — that file is written by
 * `npm run media` and anything added to it is lost on the next run.
 *
 * 1280 WebP, because OG scrapers want a single absolute URL around 1200px
 * wide and will not negotiate a srcset.
 */
const OG_WIDTH = 1280;

/** The shared card used for destinations we hold no photograph of. */
const FALLBACK_SLUG = "heritage";

function derivative(slug: string): string | null {
  const asset = MEDIA[slug];
  if (!asset) return null;
  // Fall back to the largest width built when 1280 was not produced — the
  // pipeline only emits widths the source resolution can actually support.
  const width = asset.widths.includes(OG_WIDTH)
    ? OG_WIDTH
    : asset.widths[asset.widths.length - 1];
  return `/media/${asset.group}/${asset.slug}/${width}.webp`;
}

/**
 * The OG image path for a destination's media slug, or the district fallback.
 * Relative — Next resolves it against `metadataBase`.
 */
export function ogImage(mediaSlug: string | null): string {
  const path = mediaSlug ? derivative(mediaSlug) : null;
  return path ?? derivative(FALLBACK_SLUG) ?? "/brand/logo.png";
}
