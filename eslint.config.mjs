import next from "eslint-config-next";
import nextTs from "eslint-config-next/typescript";

/**
 * Flat config. `eslint-config-next` v16 exports flat configs natively, so it
 * is spread directly — the `FlatCompat` wrapper that older guides use blows
 * up on a circular reference in the bundled React plugin.
 */
const eslintConfig = [
  ...next,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      ".next-verify/**",
      "node_modules/**",
      "public/**",
      "content/*.generated.ts",
    ],
  },
  {
    /**
     * `no-img-element` pushes `<img>` towards `next/image`. Declined, on
     * purpose and only here: `scripts/prepare-media.mjs` has already emitted
     * exactly the widths and formats we serve, so routing them through the
     * optimiser would re-encode finished work. Scoped to the three files
     * where that is the deliberate choice rather than switched off globally.
     */
    files: [
      "components/media/Frame.tsx",
      "components/site/Masthead.tsx",
      "components/site/Footer.tsx",
      "components/ornament/Pattern.tsx",
      "components/about/Portrait.tsx",
      "components/video/VideoCarousel.tsx",
      "components/video/DestinationFilm.tsx",
    ],
    rules: { "@next/next/no-img-element": "off" },
  },
];

export default eslintConfig;
