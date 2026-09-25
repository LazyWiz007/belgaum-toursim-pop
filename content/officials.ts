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
 * They come from three sources and are three different sizes. Every one is
 * square, and the `width`/`height` on the tag are an aspect-ratio hint for
 * layout stability, not a rendered size, so the mixture is harmless.
 *
 *   152px  the first composite — `dk-shivakumar` and the district four.
 *          ~1.7x at the 88px render size.
 *   230px  `rohit-singh`, from an 800x800 photograph. Genuinely sharp.
 *    98px  `g-parameshwara` and `kj-george`, cut from the 2000x165 banner
 *          the client supplied. **That is only 1.1x — effectively no retina
 *          resolution at all, and visibly softer than the rest of the row.**
 *          Upscaling would not help. Proper portraits of these two are worth
 *          asking the department for; see Open Questions.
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
  /** `false` when no photograph has been supplied — renders a monogram. */
  photo?: false;
};

/**
 * State ministers.
 *
 * Replaced wholesale on 2026-09-25 from a banner the client supplied
 * (`public/brand/Ministers 2026.webp`). The previous four — Siddaramaiah as
 * Chief Minister, D.K Shivakumar as his deputy, H.K Patil at Tourism, and
 * Satish Jarkiholi as District In-charge Minister — were out of date.
 *
 * ⚠️ **Satish Jarkiholi was dropped, and that was a judgement call.** He held
 * a DISTRICT post (In-charge Minister for Belagavi), and the supplied banner
 * lists only the three state ministers, so there was nothing to update him
 * from. Leaving a stale entry beside three fresh ones is the worse error on a
 * government page — but if that post still exists and is still his, he needs
 * adding back. Raised with the client; see Open Questions.
 */
export const STATE_OFFICIALS: Official[] = [
  {
    slug: "dk-shivakumar",
    name: "D.K Shivakumar",
    role: "Hon'ble Chief Minister",
    body: "Government of Karnataka",
  },
  {
    slug: "g-parameshwara",
    name: "Dr. G. Parameshwara",
    role: "Hon'ble Deputy Chief Minister",
    body: "Government of Karnataka",
  },
  {
    slug: "kj-george",
    name: "K. J. George",
    role: "Hon'ble Minister for Energy and Tourism",
    body: "Government of Karnataka",
  },
];

/** The district administration and the department's Belagavi office. */
export const DISTRICT_OFFICIALS: Official[] = [
  {
    slug: "mohammad-roshan",
    name: "Mohammad Roshan, IAS",
    role: "Deputy Commissioner",
    // DTDC is left unexpanded on purpose: the source does not say what it
    // stands for and guessing at the name of a statutory committee on a
    // government page is exactly the kind of invention to avoid.
    body: "Chairman of DTDC, Belagavi",
  },
  {
    // Replaced Soumya Bapat on 2026-09-25. No photograph was supplied, so
    // this one renders as a monogram; drop a `geetha-kaulagi.webp` into
    // `public/media/officials/` and remove `photo: false` when one arrives.
    slug: "geetha-kaulagi",
    name: "Geetha Kaulagi",
    role: "Joint Director",
    body: "Tourism Department, Belagavi Div.",
    photo: false,
  },
  /**
   * Added 2026-09-25, from a separate photograph
   * (`public/brand/Rohit singh.jpeg`).
   *
   * This briefly sat alongside a second "Deputy Director, Tourism Department,
   * Belagavi" — Sadashiv Badiger — which was flagged as probably a
   * succession recorded by halves rather than two concurrent posts. The
   * client removed Badiger on 2026-09-25, which settles it: this is the post,
   * and there is one of it.
   */
  {
    slug: "rohit-singh",
    name: "Rohit Singh, IAS",
    role: "Deputy Director",
    body: "Tourism Department, Belagavi",
  },
];
