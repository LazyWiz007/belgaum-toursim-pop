/**
 * The department's own publications.
 *
 * SOURCE: belagavitourism.com — the district's existing tourism site, run by
 * the District Administration and Tourism Department, Belagavi. Both files
 * are hosted on the department's Google Drive and are linked, not copied:
 * they stay under the department's control, so a corrected edition replaces
 * itself without anyone touching this repository.
 *
 * The trade-off is a dependency on those Drive links staying public. If they
 * are ever changed or restricted the buttons break silently, so if these
 * become load-bearing they should be mirrored into `public/` with the
 * department's agreement — and a redirect kept here.
 *
 * Read 2026-09-20.
 */

export type Publication = {
  slug: string;
  kicker: string;
  title: string;
  /** One paragraph, our words, describing what the reader actually gets. */
  blurb: string;
  /** The publication's own table of contents, where it states one. */
  contents?: string[];
  href: string;
  cta: string;
  /**
   * Media slug for the card image.
   *
   * These are generated cover mockups supplied by the client, not the
   * department's artwork and not photographs — see PUBLICATION_COVERS in
   * `scripts/media-manifest.mjs`. The accurate replacement is page 1 of
   * each PDF, which needs the department's agreement.
   */
  media: string;
};

export const PUBLICATIONS: Publication[] = [
  {
    slug: "coffee-table-book",
    kicker: "2025 edition",
    title: "Belagavi Coffee Table Book",
    blurb:
      "The department's photographic survey of the district — festivals, historical sites, eco-tourism and the places people actually go. Made to be looked at rather than searched, and the best single thing to read before a first visit.",
    href: "https://drive.google.com/file/d/1sK-B9hNfWP5ZkQz0-qGRRRulpxU0KCAp/view?usp=sharing",
    cta: "View the book",
    media: "coffee-table-book",
  },
  {
    slug: "detailed-guide",
    kicker: "Official guide",
    title: "Complete Guide to Belagavi Tourism",
    blurb:
      "The practical companion: how to reach the district, what to eat, and eleven ready-made routes — single days through each taluk, two- and three-day runs across the district, and themed circuits.",
    // Reproduced from the guide's own contents page. These are the
    // department's route names, not ours — the district circuits in
    // particular are the itineraries this site cannot yet publish itself.
    contents: [
      "About Belagavi",
      "Major events in the district",
      "How to reach",
      "Eleven district circuits — one, two and three days",
      "Must-visit places",
      "Native foods to try",
    ],
    href: "https://drive.google.com/file/d/1SfNg0-cYuyE7SvrEvaXZwo8tWav5jhZz/view?usp=sharing",
    cta: "Download the guide",
    media: "complete-guide",
  },
];

export const PUBLICATIONS_INTRO = {
  eyebrow: "From the department",
  title: "Read the district",
  titleItalic: "before you go",
  body:
    "Two publications from the District Administration and Tourism Department, Belagavi — hosted by the department, and opened here rather than copied.",
};
