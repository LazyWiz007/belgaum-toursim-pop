import { DESTINATIONS, taluks, talukSlug } from "@/content/destinations";
import { PLAN_PAGES, PLAN_ORDER } from "@/content/plan-pages";
import { EVENTS } from "@/content/events";

/**
 * Everything the site can be searched for, built once at build time.
 *
 * ~135 documents. Small enough to ship whole and search entirely in the
 * browser — no search server, nothing to keep running, and it works on the
 * static deployment we already have.
 *
 * Only `summary` goes in the index, never `history`: the full descriptions
 * are 24 KB across 111 entries, and a match in a paragraph nobody can see
 * in the results is a worse result, not a better one.
 */

export type SearchDoc = {
  id: string;
  title: string;
  /** "Kittur Taluk", "Plan your trip" — shown under the title. */
  context: string;
  body: string;
  href: string;
  group: "Places" | "Taluks" | "Plan" | "Events" | "Pages";
  /** Sorts within a group. Visitor count for places, 0 elsewhere. */
  weight: number;
  /** Alternative spellings — see ALIASES. */
  alt?: string;
};

/**
 * Names this district is also searched by.
 *
 * This matters more here than fuzzy matching does. "Belgaum" is the
 * pre-2014 official name and is still what many people type; "Savadatti"
 * and "Saundatti" are both in everyday use, and the department's own two
 * PDFs disagree with each other. A search that fails on the old name of
 * the district is broken for exactly the people most likely to use it.
 */
const ALIASES: Record<string, string> = {
  "belagavi-kunda": "belgaum kunda sweet",
  "saundatti-fort": "savadatti sawadatti soundatti",
  "saundatti-yellamma": "savadatti yellamma renuka ellamma",
  "rajahamsagad-fort": "yellur gadh yellur fort",
  "kamal-basadi": "kamal basti kamala basadi neminatha",
  "kittur-fort": "chennamma rani chennamma",
  "gokak-falls": "gokak waterfall",
  "godachinmalki-falls": "markandeya falls godachinamalki",
  "sri-sogal-kshetra": "sogal someshwar",
  chinchali: "chinchli mayakka",
  degaonvi: "degaon kamala narayana",
  halasi: "hals kadamba",
  "sri-ramakrishna-ashram": "vivekananda ramakrishna math",
};

/** Taluk names as people actually spell them. */
const TALUK_ALIASES: Record<string, string> = {
  Belagavi: "belgaum belgaon",
  Saundatti: "savadatti sawadatti soundatti",
  Chikkodi: "chikodi chikkodi",
  Bailhongal: "bailhongala bailahongal",
  Khanapur: "khanapura",
  Hukkeri: "hukeri",
  Raibag: "raybag raibagh",
  Kagwad: "kagawad",
  Ramdurg: "ramadurga ramdurga",
  Athani: "athni",
  Gokak: "gokaka",
  Nippani: "nipani",
  Kittur: "kitturu chennamma",
};

export function buildSearchIndex(): SearchDoc[] {
  const docs: SearchDoc[] = [];

  for (const d of DESTINATIONS) {
    docs.push({
      id: `place:${d.slug}`,
      title: d.name,
      context: d.taluk ? `${d.taluk} Taluk` : "Belagavi District",
      body: [d.summary, d.officialCategory].filter(Boolean).join(" "),
      href: `/explore/${d.slug}`,
      group: "Places",
      weight: d.annualVisitors ?? 0,
      alt: ALIASES[d.slug],
    });
  }

  for (const t of taluks()) {
    docs.push({
      id: `taluk:${t.taluk}`,
      title: `${t.taluk} Taluk`,
      context: `${t.count} places`,
      body: "taluk taluq tehsil",
      href: `/explore/taluk/${talukSlug(t.taluk)}`,
      group: "Taluks",
      weight: t.count,
      alt: TALUK_ALIASES[t.taluk],
    });
  }

  // The district itself, under every name it goes by. "Belgaum" is the
  // pre-2014 official spelling and is plausibly the most common single
  // query this site will ever receive; without this it matched nothing
  // useful at all.
  docs.push({
    id: "page:/explore#district",
    title: "Belagavi District",
    context: `${DESTINATIONS.length} places across ${taluks().length} taluks`,
    body: "district overview every place",
    href: "/explore",
    group: "Pages",
    weight: 0,
    alt: "belgaum belgaon venugrama velugrama belagaum",
  });

  for (const slug of PLAN_ORDER) {
    const p = PLAN_PAGES[slug];
    docs.push({
      id: `plan:${slug}`,
      title: `${p.title} ${p.titleItalic}`,
      context: "Plan your trip",
      body: p.intro,
      href: `/plan/${slug}`,
      group: "Plan",
      weight: 0,
    });
  }

  for (const e of EVENTS.filter((x) => x.kind === "event")) {
    docs.push({
      id: `event:${e.slug}`,
      title: e.title,
      context: "Event",
      body: e.summary,
      href: `/events/${e.slug}`,
      group: "Events",
      weight: 0,
    });
  }

  const pages: [string, string, string][] = [
    ["Explore", "Every place in the district", "/explore"],
    ["Taluks", "All thirteen taluks", "/explore/taluk"],
    ["Heritage", "Rattas, Kadambas, Adil Shahis, the Marathas and the British", "/heritage"],
    ["Events", "What is happening in Belagavi", "/events"],
    ["Stories", "Travel writing from the district", "/stories"],
    ["About", "Where this site's information comes from, and contact details", "/about"],
    ["Plan your trip", "How to reach, where to stay, getting around", "/plan"],
  ];
  for (const [title, body, href] of pages) {
    docs.push({ id: `page:${href}`, title, context: "Page", body, href, group: "Pages", weight: 0 });
  }

  return docs;
}
