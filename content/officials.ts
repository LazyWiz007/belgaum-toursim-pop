/**
 * The office-holders shown on the About page.
 *
 * SOURCE: a composite image supplied by the client,
 * `public/brand/Minister pictures.webp`, kept in the repo unchanged. Names
 * and designations are transcribed from it **verbatim** — including
 * "D.K Shivakumar" and "H.K Patil" without a space after the initials, and
 * "Dist. Incharge Minister" — because these are real people's names and
 * titles and tidying them is not ours to do.
 *
 * ── THIS LIST GOES STALE, AND IT GOES STALE SILENTLY ────────────────────
 *
 * Every entry is an elected or appointed office. Cabinets are reshuffled and
 * officers are transferred, and nothing in this codebase will notice. A wrong
 * minister on a government tourism site is not a cosmetic bug.
 *
 * Before launch, and at every change of government or district posting, this
 * list must be confirmed against the department. `REVIEWED` below is the last
 * date anyone actually checked.
 *
 * ── THE PHOTOGRAPHS ─────────────────────────────────────────────────────
 *
 * Six of the seven were cut out of that one composite, where each circle is
 * 152x152 — so those files are 152px and no larger. They render at 88px,
 * which is only ~1.7x density: slightly soft on a retina screen, and they
 * cannot be shown any larger. Higher-resolution originals from the
 * department would fix that; upscaling these would not.
 *
 * `rohit-singh` came separately as an 800x800 photograph and is cropped to
 * 230px, so it is the one that is genuinely sharp (2.6x). The files are
 * therefore NOT all the same pixel size. That is fine: every one is square,
 * and the `width`/`height` on the tag are an aspect-ratio hint for layout
 * stability, not a rendered size.
 *
 * The square crops carry white corners outside the ring, so each file has a
 * circular alpha mask baked in. Do not add `rounded-full` on top — it would
 * clip inside the existing ring and shave it.
 */

/** Last date a human confirmed these names and offices. */
export const REVIEWED = "2026-09-25";

export type Official = {
  slug: string;
  name: string;
  /** Their office. */
  role: string;
  /** The body they hold it in. */
  body: string;
};

/** State ministers. */
export const STATE_OFFICIALS: Official[] = [
  {
    slug: "siddaramaiah",
    name: "Siddaramaiah",
    role: "Hon'ble Chief Minister",
    body: "Govt. of Karnataka",
  },
  {
    slug: "dk-shivakumar",
    name: "D.K Shivakumar",
    role: "Deputy Chief Minister",
    body: "Govt. of Karnataka",
  },
  {
    slug: "satish-jarkiholi",
    name: "Satish Jarkiholi",
    role: "Dist. Incharge Minister",
    body: "Hon'ble Minister of Public Works",
  },
  {
    slug: "hk-patil",
    name: "H.K Patil",
    role: "Minister of Tourism",
    body: "Govt. of Karnataka",
  },
];

/** The district administration and the department's Belagavi office. */
export const DISTRICT_OFFICIALS: Official[] = [
  {
    slug: "mohammad-roshan",
    name: "Mohammad Roshan",
    role: "Deputy Commissioner",
    // DTDC is left unexpanded on purpose: the source does not say what it
    // stands for and guessing at the name of a statutory committee on a
    // government page is exactly the kind of invention to avoid.
    body: "Chairman of DTDC, Belagavi",
  },
  {
    slug: "soumya-bapat",
    name: "Soumya Bapat",
    role: "Joint Director",
    body: "Tourism Department, Belagavi Div.",
  },
  {
    slug: "sadashiv-badiger",
    name: "Sadashiv Badiger",
    role: "Deputy Director",
    body: "Tourism Department, Belagavi",
  },
  /**
   * Added 2026-09-25 at the client's request, from a separate photograph
   * (`public/brand/Rohit singh.jpeg`).
   *
   * NOTE: this is the **second** entry reading "Deputy Director / Tourism
   * Department, Belagavi" — Sadashiv Badiger above has the same. That may be
   * right, but it is more often the shape of a succession that has only been
   * half recorded, or of two posts whose exact designations differ. Flagged
   * to the client; see Open Questions in MEMORY.md. Do not silently resolve
   * it by editing one of the two.
   */
  {
    slug: "rohit-singh",
    name: "Rohit Singh, IAS",
    role: "Deputy Director",
    body: "Tourism Department, Belagavi",
  },
];
