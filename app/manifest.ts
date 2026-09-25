import type { MetadataRoute } from "next";

/**
 * The web app manifest.
 *
 * Written here rather than shipping the generator's `site.webmanifest`,
 * which had empty `name` and `short_name` — an installed icon with no label
 * — and `#ffffff` for both colours, which is not this site's palette. Next
 * serves this at `/manifest.webmanifest` and links it automatically.
 *
 * `theme_color` is forest, because that is what the browser chrome tints to
 * on Android, and the site's own header is forest over the hero.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Belagavi — Karnataka Tourism",
    short_name: "Belagavi",
    description:
      "Every place the Department of Tourism records in Belagavi district, Karnataka.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f1e7",
    theme_color: "#173a2a",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
