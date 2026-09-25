/**
 * The official portal links every government tourism site is expected to
 * carry: the statutory pages, the district administration, and the state
 * tourism board.
 *
 * SOURCE: the footer of belagavitourism.com, the district's own site, run by
 * the District Administration and Tourism Department, Belagavi. Read and
 * every URL checked 2026-09-24. Nothing here is guessed — a footer is
 * exactly where an invented URL survives longest without anyone noticing.
 *
 * ── WHAT WAS DEDUCTED FROM THE OFFICIAL FOOTER, AND WHY ─────────────────
 *
 *  - `kttf.karnatakatourism.org` ("KTTF Registration for Organizers")
 *    answers **HTTP 522** — Cloudflare cannot reach the origin. It is
 *    already broken on the department's own site. Left out until it is back;
 *    shipping a dead link is worse than not offering one.
 *  - `karnatakatourism.org/department/index.php/tourism-policy/` is a
 *    **404**. Replaced with the board's live policy page, which is where
 *    `karnatakatourism.org/tourism-policy/` redirects.
 *  - The Icons8 attribution is theirs, not ours. We do not use Icons8, so
 *    repeating the credit would be a false statement.
 *  - "Content Complain", "Content Feedback" and "Copyright Content" are
 *    three separate links on their footer pointing at the **same** page.
 *    They are one link here.
 *
 * If any of these start 404ing, they are the department's pages to fix; do
 * not quietly repoint them somewhere plausible.
 */

export type OfficialLink = {
  label: string;
  href: string;
  /** Shown to a screen reader after the label, for anything not a web page. */
  note?: string;
};

/**
 * The header's "More" menu — the department's own top-level menu of the same
 * name, minus "About Us".
 *
 * About Us is left out on purpose: this site has its own `/about`, it is
 * already in the header, and offering two "About" entries that go to
 * different places is worse than offering one.
 *
 * All four leave the site. Labels stay in English even when the interface is
 * Kannada, because they are the titles of English pages on other people's
 * domains — translating the label but landing the reader on English is a
 * promise we cannot keep. The button itself is translated.
 *
 * Read and each URL checked 2026-09-24.
 */
export const MORE_MENU: OfficialLink[] = [
  {
    label: "Events and Opportunities",
    href: "https://belagavitourism.com/events-and-opportunities/",
  },
  { label: "News", href: "https://belagavitourism.com/category/latest-news/" },
  { label: "Belagavi District page", href: "https://belagavi.nic.in/en/" },
  { label: "Contact Us", href: "https://belagavitourism.com/contact/" },
];

/** District Administration, Belagavi — the `belagavi.nic.in` portal. */
export const DISTRICT_ADMIN: OfficialLink[] = [
  { label: "Belagavi District portal", href: "https://belagavi.nic.in/en/" },
  { label: "Deputy Commissioner", href: "https://belagavi.nic.in/en/deputy-commissioner/" },
  { label: "District contact", href: "https://belagavi.nic.in/en/contact-us/" },
  { label: "District feedback", href: "https://belagavi.nic.in/en/feedback/" },
  { label: "District help", href: "https://belagavi.nic.in/en/help/" },
  { label: "Who's who", href: "https://belagavi.nic.in/en/about-district/whos-who/" },
  { label: "District history", href: "https://belagavi.nic.in/en/history/" },
];

/** The state board, and the national tourism bodies above it. */
export const TOURISM_BOARD: OfficialLink[] = [
  { label: "Karnataka Tourism", href: "https://karnatakatourism.org/" },
  {
    label: "Karnataka Tourism Policy",
    href: "https://karnatakatourism.org/en/businesses/karnataka-tourism-policy/",
  },
  {
    label: "Tourism Policy (PDF)",
    href: "https://drive.google.com/file/d/1lRTpyjaMAqKKsrjspiK4OLipixpzzmbL/view?usp=sharing",
    note: "PDF, opens on Google Drive",
  },
  {
    label: "Stamp Duty Notification, KTP 2015–2020",
    href: "https://karnatakatourism.org/policy/stamp-duty-notification-ktp-2015-2020.pdf",
    note: "PDF",
  },
  {
    label: "Register a tourism business",
    href: "https://nidhi.tourism.gov.in/",
    note: "NIDHI, Ministry of Tourism",
  },
  { label: "Incredible India", href: "https://www.incredibleindia.org/" },
];

/**
 * The statutory row. These are the pages a government site is expected to
 * carry, and they are the department's own — published on belagavitourism.com
 * rather than restated here, so the department's wording stays the wording
 * and a revision does not need a deploy from us.
 */
/**
 * The header strip's call to action, and the footer's "Contribute" link —
 * one constant so the two cannot drift apart.
 */
export const CONTRIBUTE: OfficialLink = {
  label: "Contribute",
  href: "https://belagavitourism.com/contribute-to-the-website/",
};

export const STATUTORY: OfficialLink[] = [
  { label: "Terms and Conditions", href: "https://belagavitourism.com/terms-and-conditions/" },
  { label: "Privacy Policy", href: "https://belagavitourism.com/privacy-policy/" },
  {
    label: "Complaints, feedback and copyright",
    href: "https://belagavitourism.com/complain-feedback/",
  },
  { ...CONTRIBUTE, label: "Contribute to the website" },
  { label: "Events and opportunities", href: "https://belagavitourism.com/events-and-opportunities/" },
  { label: "Official district tourism site", href: "https://belagavitourism.com/" },
];
