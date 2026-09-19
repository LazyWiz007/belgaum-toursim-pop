/**
 * About Belagavi.
 *
 * SOURCING — a second source enters the project here.
 *
 * Until now the only source was the department's 2024 PDF, which is a table
 * of places and visitor counts and contains no narrative about the city at
 * all. Everything in this file comes from the department's own website,
 * https://karnatakatourism.org/en/destinations/belagavi and its About Us and
 * Kittur Utsava pages, read on 2026-09-20.
 *
 * That is still a departmental source, so it clears the CLAUDE.md rule
 * against invented content. Two cautions, both deliberate:
 *
 *  1. These are FACTS lifted from that page, re-expressed in our own words.
 *     Their marketing copy is not reproduced verbatim — it is written in a
 *     different voice from this site, and republishing another site's prose
 *     wholesale needs sign-off even when the publisher is the same client.
 *  2. Where their own pages disagree with each other, we say so rather than
 *     pick one. See `BEST_TIME`.
 */

export const SOURCE_URL = "https://karnatakatourism.org/en/destinations/belagavi";
export const SOURCE_READ = "20 September 2026";

/** The district's story, as the department tells it. */
export const STORY = [
  {
    heading: "The bamboo village",
    body:
      "Belagavi was Venugrama — or Velugrama — long before it was Belagavi: literally the bamboo village, for the venu that grew thickly here. It is among the oldest cities in Karnataka and the largest in area, and its recorded antiquity runs back to the 2nd century AD.",
  },
  {
    heading: "A zone of transition",
    body:
      "The district sits where Karnataka meets Maharashtra and Goa, and it has taken something from each. What the department calls a zone of cultural transition shows up in the food, the language on the street and the festivals — Marathi and Konkani inflections folded into a Kannada culture rather than sitting beside it.",
  },
  {
    heading: "The freedom struggle",
    body:
      "Belagavi is bound up with the fight for independence. Kittur Rani Chennamma raised her revolt against the East India Company here in 1824, three decades before 1857. A century later, in December 1924, the district hosted the 39th session of the Indian National Congress — the only session Mahatma Gandhi ever presided over. The Congress Well, dug to water the delegates, still stands.",
  },
  {
    heading: "The district today",
    body:
      "It is a district of art, literature, spirituality, education, industry and sport. Visvesvaraya Technological University is based here, and every technical and engineering college in Karnataka comes under it.",
  },
] as const;

/**
 * The department's two pages give different answers, so we give both.
 * Picking one and stating it as fact would be inventing a certainty that
 * the source does not have.
 */
export const BEST_TIME = {
  overview: "November to February",
  practical: "October to March",
};

/** Verbatim from the department's own site footer — not our invention. */
export const DEPARTMENT = {
  name: "Department of Tourism, Government of Karnataka",
  address: "5th Floor, Indhana Bhavan, Race Course Road, Bengaluru 560 009, Karnataka, India",
  phone: "+91-80-2235-2828",
  phoneHref: "tel:+918022352828",
  email: "feedback@karnatakatourism.org",
  site: "https://karnatakatourism.org",
};

/**
 * The Belagavi DISTRICT office — as opposed to the statewide head office
 * above. From belagavitourism.com, the district's own site, read
 * 2026-09-20. `/about` had been asking for exactly this.
 */
export const DISTRICT_OFFICE = {
  name: "Office of the Deputy Director, Department of Tourism, Belagavi District",
  address:
    "Suvarna Soudha Building, East Gate, Basement Floor TP-14, Halaga, Belagavi 590020",
  phone: "0831-2470879",
  phoneHref: "tel:+918312470879",
  email: "ddtourismb@gmail.com",
  site: "https://belagavitourism.com",
};

/**
 * How to reach the district. From the department's Kittur Utsava page, which
 * is the only place on their site that sets this out for Belagavi.
 */
export const GETTING_HERE = [
  {
    mode: "By air",
    body:
      "Belagavi Airport (IXG) at Sambra is about 10–12 km from the city centre, with direct domestic flights on selected routes. Taxis, app cabs and autos wait at the terminal.",
  },
  {
    mode: "By rail",
    body:
      "Belagavi (BGM) is a major station on the South Western Railway, with trains to Bengaluru, Mumbai, Pune, Delhi, Ahmedabad and Hyderabad among others. It sits close to the city centre.",
  },
  {
    mode: "By road",
    body:
      "National and state highways connect the district to Bengaluru, Pune, Goa and Hubballi. KSRTC and private buses run regularly, and taxis and self-drive hire are available.",
  },
] as const;

/** Within the district, per the department's practical advice. */
export const GETTING_AROUND = ["Auto-rickshaws", "Rural taxis"];
