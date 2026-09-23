import { Cormorant_Garamond, Manrope, Noto_Serif_Kannada, Noto_Sans_Kannada } from "next/font/google";

/**
 * The faces, in one place, because there are now two root layouts.
 *
 * ── LATIN ───────────────────────────────────────────────────────────────
 */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

/**
 * ── KANNADA ─────────────────────────────────────────────────────────────
 *
 * These were removed once, for loading three weights on every page to render
 * zero glyphs. They come back now because there is Kannada content, and they
 * are loaded ONLY by the Kannada root layout — an English page still
 * downloads nothing.
 *
 * Both faces are needed, not one. `--font-serif` is Cormorant → Georgia →
 * serif and **Cormorant has no Kannada glyphs at all**, so every Kannada
 * heading would otherwise fall through to whatever the operating system
 * happens to supply — inconsistent on Android, tofu on some Windows
 * installs. Noto Serif Kannada carries the display voice, Noto Sans Kannada
 * the body and the small caps labels.
 *
 * NO `weight` ARRAY, and that is not an oversight. Both faces are variable
 * fonts, and asking `next/font` for discrete weights on them fails the build
 * with `TypeError: Cannot read properties of null (reading '1')` out of
 * webpack — an error that names neither the font nor the weight. Omitting
 * `weight` loads the full variable range, which is what we want anyway.
 */
export const notoSerifKannada = Noto_Serif_Kannada({
  subsets: ["kannada"],
  variable: "--font-kannada-serif",
  display: "swap",
});

export const notoSansKannada = Noto_Sans_Kannada({
  subsets: ["kannada"],
  variable: "--font-kannada-sans",
  display: "swap",
});
