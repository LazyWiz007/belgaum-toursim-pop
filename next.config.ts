import type { NextConfig } from "next";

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
};

export default nextConfig;
