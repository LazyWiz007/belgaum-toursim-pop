/**
 * The shadow the header's links wear while they sit over the hero.
 *
 * Its own module because both `Nav` and `MoreMenu` need it and `Nav` imports
 * `MoreMenu` — importing it back out of `Nav` would close a cycle.
 *
 * Two things this has now caught twice:
 *
 *  1. It goes on the link row and the utilities, NEVER on the `<nav>` or
 *     `<header>`. Set higher up it inherits into the masthead, putting a dark
 *     halo behind dark green type on its ivory plate.
 *  2. A `<button>` does not pick it up by inheritance the way an `<a>` does,
 *     so any button in that row has to be given it explicitly or it alone
 *     washes out against a bright sky.
 *
 * Anything opaque *inside* the row — a dropdown panel — must set
 * `textShadow: "none"` to opt out, for the same reason as (1).
 */
export const OVER_HERO_SHADOW = {
  textShadow: "0 2px 16px rgba(10,24,17,0.95), 0 1px 3px rgba(10,24,17,0.75)",
} as const;
