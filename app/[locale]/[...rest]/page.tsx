import { notFound } from "next/navigation";

/**
 * The catch-all that makes unknown paths render OUR not-found.
 *
 * Without it, a request to a path that matches no route (`/nope-404`) is
 * rewritten by the middleware to `/en/nope-404`, matches nothing under
 * `[locale]`, and falls through to Next's built-in default 404 — an unstyled
 * page with no nav, no footer, no `<html lang>`. A `not-found.tsx` inside
 * `[locale]` alone never fires for it, because not-found boundaries attach
 * to routes, and an unmatched path belongs to no route.
 *
 * This catch-all is the lowest-priority route in the tree, so every real
 * route wins over it and nothing prerendered changes. It simply triggers
 * the boundary that renders `app/[locale]/not-found.tsx` — our 404, inside
 * the locale layout, with the chrome and the right document language.
 *
 * Not `dynamicParams = false`: it must match dynamically by definition —
 * it exists precisely for paths nobody enumerated.
 */
export default function CatchAllNotFound() {
  notFound();
}
