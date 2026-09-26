import { useTranslations } from "next-intl";
import { MEDIA, srcSet, largestSrc } from "@/content/media.generated";

type Props = {
  /** Key into the generated media manifest. */
  slug: string;
  /**
   * Overrides the described alt text. Pass `""` for a decorative image whose
   * meaning is already carried by adjacent text — which is what the 100
   * department photographs do, since the card label already says the place
   * name and a screen reader would otherwise hear it twice.
   */
  alt?: string;
  /** `sizes` attribute — tell the browser how wide this will actually render. */
  sizes: string;
  className?: string;
  priority?: boolean;
  /** object-position, for frames whose subject sits off-centre. */
  position?: string;
};

/**
 * One photograph.
 *
 * Uses the derivatives built by `npm run media` rather than next/image: the
 * pipeline has already produced exactly the widths and formats we want, and
 * going through the optimiser again would re-encode work that's already done.
 *
 * The blur placeholder is a 24px inline WebP from the manifest, painted as a
 * background so the frame is never empty while the real file arrives.
 *
 * ── WHERE ALT TEXT COMES FROM ───────────────────────────────────────────
 *
 * `mediaAlt.<slug>` in `messages/en.json`, so it can be translated like every
 * other string a visitor can perceive. The manifest still carries an `alt` for
 * each asset because `scripts/prepare-media.mjs` writes it, and for the 100
 * department photographs that value is a generated template that is never
 * rendered — every one of those call sites passes `alt=""`. It is the
 * fallback, and `npm run check:i18n` asserts the 27 described assets agree
 * with the catalogue so the two cannot drift.
 */
export function Frame({
  slug,
  alt,
  sizes,
  className = "",
  priority = false,
  position = "center",
}: Props) {
  const t = useTranslations("mediaAlt");
  const asset = MEDIA[slug];

  if (!asset) {
    // A missing slug should be obvious in development, not a silent gap.
    if (process.env.NODE_ENV !== "production") {
      console.warn(`<Frame> unknown media slug: "${slug}" — run \`npm run media\`?`);
    }
    return null;
  }

  /*
   * `MEDIA` is generated as `Record<string, MediaAsset>`, so a slug is a plain
   * `string` and cannot index the catalogue's typed keys. One cast here beats a
   * hand-maintained union of 127 image names that the pipeline would overwrite;
   * `npm run check:i18n` asserts every described asset has a matching key,
   * which is the guarantee the type would have given.
   */
  const altKey = slug as Parameters<typeof t>[0];

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(asset, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(asset, "webp")} sizes={sizes} />
      <img
        src={largestSrc(asset, "webp")}
        alt={alt ?? (t.has(altKey) ? t(altKey) : asset.alt)}
        width={asset.width}
        height={asset.height}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={`h-full w-full object-cover ${className}`}
        style={{
          objectPosition: position,
          backgroundImage: `url("${asset.blurDataURL}")`,
          backgroundSize: "cover",
          backgroundPosition: position,
        }}
      />
    </picture>
  );
}
