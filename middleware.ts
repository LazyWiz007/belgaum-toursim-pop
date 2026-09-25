import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * Needed even at a single locale.
 *
 * The `[locale]` segment is dynamic, so without this middleware a request
 * to `/foo` would match it with `locale = "foo"` and blow up the request
 * config. The middleware recognises that the first segment is not a locale,
 * treats the path as default-locale (`/foo` → internal rewrite `/en/foo`),
 * and the router 404s through `[locale]/not-found.tsx` as before.
 *
 * It also handles the prefix rules once Kannada exists (`/en/explore` →
 * `/explore`, `/kn/explore` served as-is). `localeDetection` is off in
 * `routing.ts`, so nothing is ever redirected by browser language.
 *
 * The matcher excludes anything with a file extension, the API routes and
 * Next internals — static assets must never pass through here.
 */
export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
