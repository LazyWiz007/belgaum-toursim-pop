/**
 * Curated source list for the media pipeline.
 *
 * This is deliberately a hand-written list, not a glob over `photos/`.
 * Not every photograph in the source folders is publishable — several have
 * powerlines, parked vehicles or construction clutter in frame. Curation is
 * the point of this file.
 *
 * `src` paths are relative to the project root. Originals are never modified.
 */

import PDF_PHOTOS from "../content/pdf-photos.json" with { type: "json" };

/**
 * The department's own photographs, lifted out of the official PDF by
 * `scripts/extract-pdf-photos.mjs`.
 *
 * Unlike everything else in this file these are NOT hand-curated — they are
 * the source document's own column of images, one per place, and the
 * curation was done by the department when it published them. They are
 * thumbnails (225–735px), so they are used on cards only; a destination
 * still needs a `photos/` original before it gets a photographic hero.
 *
 * Alt text is the place name rather than a description of the frame. That is
 * honest for a screen reader and accurate, but it is not good alt text —
 * 100 of these need an editorial pass.
 */
export const OFFICIAL_PHOTOS = Object.entries(PDF_PHOTOS).map(([slug, e]) => ({
  slug: `official-${slug}`,
  src: `photos/_from-pdf/${e.files[0]}`,
  alt: `${e.name}${e.taluk ? `, ${e.taluk} taluk` : ""} — photograph from the Department of Tourism's 2024 list`,
}));

/** Full-bleed hero frames — need to hold up at 2560px wide. */
export const HERO = [
  {
    slug: "kittur-fort",
    src: "photos/Kittur/DJI_20241205153606_0700_D.jpg",
    alt: "Aerial view of Kittur Fort's ramparts and the ruined durbar hall, framed by rain trees",
  },
  {
    slug: "savadatti-fort",
    src: "photos/Savdatti Fort/WhatsApp Image 2024-12-14 at 2.19.52 AM.jpg",
    alt: "The vast rocky plateau of Savadatti Fort seen from the air, its bastions dissolving into morning haze",
  },
  {
    slug: "yellur-fort",
    src: "photos/Yellur/DJI_20241207154152_0779_D.jpg",
    alt: "The Shivaji Maharaj memorial at Yellur Fort, seated between stone lions above the plains",
  },
  {
    slug: "kamal-basti",
    src: "photos/kamal basti/_DSC1356.jpg",
    alt: "The carved lotus ceiling and polished black pillars inside Kamal Basti, Belagavi Fort",
  },
];

/** Editorial tiles for the Top Experiences collage. */
export const EXPERIENCES = [
  // Nature
  { slug: "shabari-valley", src: "photos/Shabari valley/DJI_0041.jpg", alt: "Sheer rock cliffs rising above the temple settlement at Shabari Valley" },
  { slug: "sogal", src: "photos/Sogal/Layer 579.jpg", alt: "A dark green temple tank at Sogal seen directly from above, ringed by forest" },
  { slug: "durga-doud", src: "photos/Durga Doud/Layer 1659.jpg", alt: "Open country at Durga Doud" },
  { slug: "farming", src: "photos/Farming/IMG_5386 copy.jpg", alt: "Farmland in the Belagavi countryside" },

  // Historic
  { slug: "mudalkavi", src: "photos/Mudalkavi/DJI_0066.jpg", alt: "The great circular bastion of Mudalkavi fort, with the river beyond" },
  { slug: "halasi", src: "photos/Hals x Asoga/DJI_0006.jpg", alt: "The overgrown curtain walls and bastion of the fort at Halasi" },
  { slug: "museum", src: "photos/Museum/_DSC2048.jpg", alt: "Gallery interior at the district museum, Belagavi" },

  // Temples
  { slug: "raamtheerth", src: "photos/Raamtheerth/DJI_20241201142703_0330_D 2.jpg", alt: "The white shikharas and stepped tank of Raamtheerth seen from above" },
  { slug: "chinchli", src: "photos/Chinchli/_DSC2734.jpg", alt: "The temple at Chinchli" },
  { slug: "degaon", src: "photos/Degaon/_DSC1906.jpg", alt: "Carved stonework at the Degaon temple" },
  { slug: "st-marys-church", src: "photos/Church/IMG_3363 copy.jpg", alt: "The buttressed laterite flank of St. Mary's Church, Belagavi, its Gothic arches running back into the trees" },
  { slug: "sangolli", src: "photos/Sangoli/_DSC2085.jpg", alt: "The memorial at Sangolli, birthplace of Sangolli Rayanna" },

  // Food & Flavours
  { slug: "kunda", src: "photos/Food/_DSC1390 copy.jpg", alt: "Belagavi kunda being stirred in a wide pan, caramel-gold and glistening" },
  { slug: "food-plate", src: "photos/Food/_DSC2481 copy.jpg", alt: "A plate of local Belagavi food" },
  { slug: "handicrafts", src: "photos/Handicrafts/WhatsApp Image 2024-12-17 at 9.13.54 AM (1) copy.jpg", alt: "Hand-woven bowls in dyed fibre, stacked on a reed mat" },
  { slug: "tradition", src: "photos/Tradition/janapada copy.jpg", alt: "Folk performers in traditional Belagavi dress" },
];

/**
 * Wide, full-bleed frames used as section backgrounds. Same widths as the
 * hero — these run edge to edge.
 */
export const BANDS = [
  {
    slug: "plan-band",
    src: "photos/Torgal/IMG_4403.jpg",
    alt: "The temple at Torgal under a heavy monsoon sky, its shikhara rising above a pillared hall",
  },
];

/** Editorial images for Heritage and Events & Stories. */
export const FEATURES = [
  {
    slug: "heritage",
    src: "photos/Degaon/_DSC1906.jpg",
    alt: "The pillared hall of the Kamala Narayana Temple at Degaon, its carved Kadamba columns receding into shadow",
  },
  {
    slug: "kittur-utsava",
    src: "photos/kittur utsav/_DSC2986.jpg",
    alt: "A kabaddi match in progress before a packed crowd during Kittur Utsava",
  },
  {
    slug: "rajyotsava",
    src: "photos/Rajyotsav/Layer 22 copy.jpg",
    alt: "Crowds filling the streets around a decorated chariot, seen from directly above, during Kannada Rajyotsava",
  },
  {
    slug: "belagavi-city",
    src: "photos/City Ankonde/240A3510 copy.jpg",
    alt: "A tiled and red-brick pavilion in a city garden in Belagavi, potted palms along its terrace and people sitting on the steps",
  },
];

/**
 * Cover mockups for the department's two publications.
 *
 * NOT photography, and not the department's artwork: these are generated
 * mockups supplied by the client, showing an invented cover design for each
 * real publication. They stand in until the department provides its own
 * cover images — or until the covers are lifted from page 1 of the two PDFs,
 * which is the accurate option and needs the department's say-so.
 *
 * Sources live in `assets/` rather than `photos/`, because `photos/` is
 * gitignored as client-Drive material and these are neither: they are not
 * regenerable from anything, so they are committed.
 */
export const PUBLICATION_COVERS = [
  {
    slug: "coffee-table-book",
    src: "assets/publications/coffee-table-book.png",
    alt: "The Belagavi Coffee Table Book lying on a wooden table beside a cup of coffee, its cover showing fort ramparts above the city at sunrise",
  },
  {
    slug: "complete-guide",
    src: "assets/publications/complete-guide.png",
    alt: "The Complete Guide to Belagavi Tourism on a desk with a map, compass and camera, its cover showing the fort walls above the city",
  },
];

/**
 * Hero background video.
 *
 * Sources are 4K and 174-722 MB each; `scripts/prepare-video.mjs` cuts them
 * to short, silent, looping web renditions. Found by filename rather than
 * path, because the Drive export folders get reshuffled.
 */
export const HERO_VIDEO = [
  { slug: "savadatti-fort", file: "SAVADATTI FORT.mp4" },
  { slug: "yellur-fort", file: "Yellur fort.mp4" },
  { slug: "western-ghats", file: "Western Ghats.mp4" },
  { slug: "shantigiri", file: "Shanthi Giri.mp4" },
  { slug: "sri-kshetra", file: "SRI KSHETRA.mp4" },
];
