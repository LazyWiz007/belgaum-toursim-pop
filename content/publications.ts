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

/**
 * `title` is the publication's own name. The kicker, our one-paragraph blurb,
 * the button label and the reproduced contents list are
 * `publications.items.<slug>.*` in `messages/en.json`. Only one of the two
 * publications states a contents list, so it names its own message key — the
 * field's type IS the set of keys that exist, so pointing at a list that was
 * never written does not compile.
 */
export type PublicationSlug = "coffee-table-book" | "detailed-guide";

export type Publication = {
  slug: PublicationSlug;
  title: string;
  contentsKey?: "items.detailed-guide.contents";
  href: string;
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
    title: "Belagavi Coffee Table Book",
    href: "https://drive.google.com/file/d/1sK-B9hNfWP5ZkQz0-qGRRRulpxU0KCAp/view?usp=sharing",
    media: "coffee-table-book",
  },
  {
    slug: "detailed-guide",
    title: "Complete Guide to Belagavi Tourism",
    contentsKey: "items.detailed-guide.contents",
    href: "https://drive.google.com/file/d/1SfNg0-cYuyE7SvrEvaXZwo8tWav5jhZz/view?usp=sharing",
    media: "complete-guide",
  },
];


