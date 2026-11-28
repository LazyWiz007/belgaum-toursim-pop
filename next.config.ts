import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/**
 * A production build without `NEXT_PUBLIC_SITE_URL` is worse than a failed one.
 *
 * `app/layout.tsx`, `app/sitemap.ts` and `app/robots.ts` all fall back to
 * `http://localhost:3000`. Deployed that way the site still *works*, so
 * nothing looks broken — but every canonical URL, every Open Graph image and
 * all 140 sitemap entries point at localhost, and the whole SEO pass is
 * silently wasted. Fail loudly at build time instead.
 *
 * `npm run verify` passes a sentinel: it is a local production-shape smoke
 * build, not a deployment, so it has nothing real to declare.
 */
if (
  process.env.NODE_ENV === "production" &&
  !process.env.NEXT_PUBLIC_SITE_URL &&
  !process.env.VERCEL_PROJECT_PRODUCTION_URL
) {
  throw new Error(
    "No site URL available for a production build.\n" +
      "Without one, every canonical URL, Open Graph image and sitemap entry\n" +
      "would point at http://localhost:3000 — silently, while the site still\n" +
      "looks fine.\n\n" +
      "On Vercel this is provided automatically as VERCEL_PROJECT_PRODUCTION_URL.\n" +
      "Elsewhere, set NEXT_PUBLIC_SITE_URL=https://your-domain",
  );
}

/**
 * Security headers.
 *
 * No Content-Security-Policy yet, deliberately: destination pages emit inline
 * JSON-LD and several components set inline `style`, so a useful CSP needs a
 * nonce threaded through the layout. That is its own task, and a CSP with
 * `unsafe-inline` would be theatre.
 *
 * `Permissions-Policy` keeps `geolocation=(self)` — Ask Belagavi's "Use my
 * location" depends on it, and locking it down here would break that feature
 * with no error message anywhere.
 */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=()" },
  // Ignored over plain http, so it is safe to send everywhere.
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /**
   * Dev and production normally share `.next`, so running `next build` while
   * `next dev` is up overwrites the chunks the dev server is serving and it
   * dies with "Cannot find module './577.js'". `npm run verify` sets this to
   * a separate directory so a production check can run against a live dev
   * server without touching it.
   */
  distDir: process.env.NEXT_DIST_DIR || ".next",

  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },

      /**
       * Everything under `public/` is served `public, max-age=0` by default,
       * which means the browser revalidates EVERY image, poster and video on
       * EVERY page view. Each of those is a billable CDN request on Vercel,
       * and a measured homepage view made 28 of them before this.
       *
       * Two tiers, because the two groups differ in one way that matters.
       *
       * Tier 1 — `immutable`. These are emitted by `npm run media` and named
       * by width (`hero/kittur-fort/1280.avif`). The pipeline never rewrites
       * a file in place: a different image is a different slug, a different
       * size is a different filename. So the URL identifies the bytes, and a
       * year of `immutable` is simply true.
       */
      {
        source: "/media/:dir(hero|experiences|bands|features|official|publications)/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },

      /**
       * Tier 2 — a day fresh, a week stale-while-revalidate. These ARE
       * replaced in place by hand: an official leaves and their portrait is
       * overwritten at the same path, the emblem gets redrawn, a video
       * thumbnail is re-pulled. `immutable` would pin a year-old face on a
       * government page with no way to flush it short of renaming the file.
       *
       * `stale-while-revalidate` still removes the per-view revalidation —
       * the cost becomes roughly one request per asset per day, not one per
       * visitor per page — while a replacement appears within a day.
       */
      {
        source: "/media/:dir(officials|video)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/:dir(brand|patterns)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
