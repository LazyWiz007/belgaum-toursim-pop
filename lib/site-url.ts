/**
 * The canonical origin for this deployment.
 *
 * Resolution order, and the reasoning:
 *
 *  1. `NEXT_PUBLIC_SITE_URL` — an explicit answer always wins. This is what
 *     a real custom domain uses.
 *  2. `VERCEL_PROJECT_PRODUCTION_URL` — Vercel sets this at build time to
 *     the project's production domain. It exists so nobody has to guess
 *     their own URL before the first deploy, which is a chicken-and-egg the
 *     earlier version of this cheerfully created.
 *  3. `http://localhost:3000` — development only.
 *
 * A production build with none of the above THROWS. That is deliberate:
 * falling back to localhost in production is silent and poisons every
 * canonical URL, Open Graph image and sitemap entry while the site still
 * looks perfectly fine.
 *
 * Note both Vercel variables are server-only (no `NEXT_PUBLIC_` prefix),
 * which is fine — every consumer here is server-side.
 */

function resolve(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "No site URL available.\n" +
        "Set NEXT_PUBLIC_SITE_URL to the canonical origin, e.g.\n" +
        "  NEXT_PUBLIC_SITE_URL=https://belagavi.example.org\n" +
        "On Vercel this is normally unnecessary — VERCEL_PROJECT_PRODUCTION_URL\n" +
        "is provided automatically. Getting here means neither was set.",
    );
  }
  return "http://localhost:3000";
}

export const SITE_URL = resolve();
