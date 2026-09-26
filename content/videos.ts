/**
 * The department's own YouTube channel, and its videos.
 *
 * SOURCE: youtube.com/@BelagaviTourismofficial — "Belagavi Tourism Official",
 * run by the District Administration and Tourism Department, Belagavi.
 * Scraped 2026-09-25; 52 videos, the channel's full published list at that
 * date.
 *
 * ── `slug` IS SET BY A HUMAN, NOT BY THE MATCHER ────────────────────────
 *
 * Only 8 of the 52 carry a destination slug. That is deliberate, and it is
 * the interesting part of this file.
 *
 * `scripts/match-youtube.mts` proposes matches, and it accepts ONLY an exact
 * name or an exact alias phrase. A fuzzy pass was written first and thrown
 * away, because it was confidently wrong in ways that would have shipped:
 *
 *   Chachadi Fort            -> Adi            ("adi" is inside "Chachadi")
 *   Malaprabha Dam           -> Hidkal Dam     (different dams)
 *   Torgal Fort              -> Rajahamsagad Fort
 *   Karisiddeshwara Temple   -> Kapileshwar Temple
 *   Shri Mayakka Devi Temple -> Sri Mavuli Devi Temple, Kankumbi
 *
 * That last one scored 107 against a runner-up of 17 — a six-fold lead, and
 * still wrong: Mayakka Devi is at Chinchali. The words "Devi Temple" carried
 * the score. No threshold separates that from a real match, because the
 * failure is not a weak score, it is a strong score for the wrong reason.
 *
 * A video of the wrong fort on a place's page sends somebody down the wrong
 * road. So the remaining 44 sit in `content/youtube-review.json` with the
 * matcher's suggestion, for the department to confirm. Fill `slug` in here as
 * each is confirmed; do not paste the suggestions in wholesale.
 *
 * ── DUPLICATES ─────────────────────────────────────────────────────────
 *
 * The channel has re-uploaded 14 places under slightly different titles.
 * Those carry `duplicate: true` and are kept out of the homepage carousel so
 * it does not show the same fort twice, but stay in the list so a place page
 * can still find its video.
 *
 * ── THUMBNAILS ─────────────────────────────────────────────────────────
 *
 * Downloaded and re-encoded into `public/media/video/<id>.webp` rather than
 * hotlinked from `i.ytimg.com`. Hotlinking would put a Google request on the
 * homepage of a government site for every visitor before they have chosen to
 * watch anything, and would hand YouTube an impression either way. 52 at
 * 640x360 come to about 1.6 MB, and the carousel loads them lazily.
 */

export const CHANNEL = {
  name: "Belagavi Tourism Official",
  handle: "@BelagaviTourismofficial",
  url: "https://www.youtube.com/@BelagaviTourismofficial",
  /** Opens YouTube with the subscribe dialog already up. */
  subscribeUrl:
    "https://www.youtube.com/channel/UCeZbx-_XZz0V58OVd8-QUDw?sub_confirmation=1",
};

export type Video = {
  /** YouTube id. Also the thumbnail filename. */
  id: string;
  /** The place as the channel titles it — not necessarily one of ours. */
  place: string;
  /** Our destination, where a human has confirmed it. */
  slug: string | null;
  /** A re-upload of a place already covered above. */
  duplicate?: boolean;
};

export const VIDEOS: Video[] = [
  { id: "s71ubmslBCo", place: "Hidkal Dam", slug: "hidkal-dam" },
  { id: "tXgEdXg2RT8", place: "Gokak 1", slug: null },
  { id: "7unmsOfASYg", place: "Halasi", slug: "halasi" },
  { id: "FkIjwypBpGE", place: "Mahasaheb Darga", slug: null },
  { id: "i65rmoXg7co", place: "Malaprabha Dam", slug: null },
  { id: "makFv4hrINo", place: "Panchalingeshwara temple", slug: null },
  { id: "s3g3O7yZY58", place: "Torgal Fort", slug: null },
  { id: "EoTrS-Ge5bs", place: "Western Ghats", slug: "western-ghats" },
  { id: "94ZKcmdlm5k", place: "Yallalingeshwara Temple", slug: null },
  { id: "TJm1pFVaIdc", place: "Examba", slug: null },
  { id: "J0dyVqDh7W0", place: "Karisiddeshwara Temple", slug: null },
  { id: "XPJwzpoziJg", place: "Kittur fort", slug: "kittur-fort" },
  { id: "PmS97y8VLis", place: "RAJAWADA  Nippani", slug: null },
  { id: "aV2CaBLFi6U", place: "Rajguru Kalmata", slug: null },
  { id: "t3zyw2UCzi0", place: "Sangolli Rayanna Punya Bhoomi", slug: null },
  { id: "CF0KP11lEHM", place: "Shri Mayakka Devi Temple", slug: null },
  { id: "mp1N13X5rkQ", place: "Shanthi Giri", slug: null },
  { id: "8PBWvn20mKM", place: "Sangolli Rayanna", slug: null },
  { id: "rr8sAYKvC6E", place: "Yellur fort", slug: "rajahamsagad-fort" },
  { id: "sZV4CzBiZOw", place: "PARASGHAD FORT", slug: null },
  { id: "Mq9aUmx4N7o", place: "Beautiful Falls", slug: null },
  { id: "lequ9lzSDl8", place: "Renuka Yeallamma Temple", slug: null },
  { id: "QFq0Nh4yqwg", place: "Chachadi Fort", slug: null },
  { id: "u61cQj4C4ws", place: "Belagavi Expo 2025 Inauguration Ceremony", slug: null },
  { id: "VuCh3CCoDn4", place: "YALLALINGESHWARA", slug: null },
  { id: "gjTmeLcwwSE", place: "SHRI MALLIKARJUN TEMPLE", slug: null },
  { id: "vq56iz4mBvM", place: "SRI KSHETRA", slug: "sri-kshetra" },
  { id: "cgMYo84ijh8", place: "SAVADATTI HILLS", slug: null },
  { id: "4YIIV53GpwM", place: "ARANYA SIDDESHWARA TEMPLE", slug: null },
  { id: "AKv4hVffCIE", place: "HOLEAMMA", slug: null },
  { id: "ZYJMXCMk6Lg", place: "PARASGHAD FORT", slug: null, duplicate: true },
  { id: "NVQICjAk-qE", place: "Examba", slug: null, duplicate: true },
  { id: "RcnOvFUyPlU", place: "Karisiddeshwara Temple", slug: null, duplicate: true },
  { id: "WGXEiLpJYZw", place: "Renuka Yeallamma Temple", slug: null, duplicate: true },
  { id: "q9pgHA6oc18", place: "Kittur fort", slug: "kittur-fort", duplicate: true },
  { id: "wfLwggX57uc", place: "RAJAWADA  Nippani", slug: null, duplicate: true },
  { id: "tGN-aUcnosY", place: "Rajguru Kalamata", slug: null },
  { id: "Chc9n92fvds", place: "Sangolli Rayanna Punya Bhoomi", slug: null, duplicate: true },
  { id: "oJGWwP9cD1k", place: "Sangolli Rayanna", slug: null, duplicate: true },
  { id: "DqiU2QgwR7c", place: "Shanthi Giri", slug: null, duplicate: true },
  { id: "foNnOogYvUU", place: "Shri Mayakka Devi Temple", slug: null, duplicate: true },
  { id: "T6KtwAHurS8", place: "Yellur fort", slug: "rajahamsagad-fort", duplicate: true },
  { id: "9ctlH7iKKFQ", place: "Halasi - Historic Temple", slug: null },
  { id: "ykFOs9etj8o", place: "Malaprabha Dam", slug: null, duplicate: true },
  { id: "PTySfmCEWxw", place: "Panchalingeshwara temple", slug: null, duplicate: true },
  { id: "kMZICx5qMws", place: "Torgal Fort", slug: null, duplicate: true },
  { id: "cMJ_3ASRuKU", place: "Majestic Western Ghats", slug: null },
  { id: "q2WGjeES5Ys", place: "Shree Yallalingeshwar Mutt - Temple", slug: null },
  { id: "CL0ptB9ZF44", place: "Chachadi fort in Chachadi", slug: null },
  { id: "HWBTQ_z4d2E", place: "Waterfalls", slug: null },
  { id: "IOtxFyqaVmQ", place: "Experience Gokak", slug: null },
  { id: "qlOh7QtDXSw", place: "Hidkal dam - Raja Lakhamagouda dam", slug: null },];

/** `watch?v=` rather than `youtu.be`, which some corporate filters block. */
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const thumbUrl = (id: string) => `/media/video/${id}.webp`;

/** The carousel's set: one per place, and only places we have a video for. */
export const FEATURED_VIDEOS = VIDEOS.filter((v) => !v.duplicate);

/** The video for a destination page, if one has been confirmed. */
export function videoFor(slug: string): Video | undefined {
  return VIDEOS.find((v) => v.slug === slug);
}
