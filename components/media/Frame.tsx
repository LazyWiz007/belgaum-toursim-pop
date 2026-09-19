import { MEDIA, srcSet, largestSrc } from "@/content/media.generated";

type Props = {
  /** Key into the generated media manifest. */
  slug: string;
  /** Overrides the alt text stored in the manifest. */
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
 */
export function Frame({
  slug,
  alt,
  sizes,
  className = "",
  priority = false,
  position = "center",
}: Props) {
  const asset = MEDIA[slug];

  if (!asset) {
    // A missing slug should be obvious in development, not a silent gap.
    if (process.env.NODE_ENV !== "production") {
      console.warn(`<Frame> unknown media slug: "${slug}" — run \`npm run media\`?`);
    }
    return null;
  }

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(asset, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(asset, "webp")} sizes={sizes} />
      <img
        src={largestSrc(asset, "webp")}
        alt={alt ?? asset.alt}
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
