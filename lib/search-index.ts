import type { getTranslations } from "next-intl/server";
import { DESTINATIONS, taluks, talukSlug } from "@/content/destinations";
import { PLAN_ORDER } from "@/content/plan-pages";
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

/**
 * Stable ids, never display text.
 *
 * These used to be the English headings ("Places"), which coupled the index
 * to `SiteSearch`'s `GROUP_ORDER` by literal string — so translating a
 * heading would silently have emptied a group. The heading now comes from
 * `search.group*`; this is only a key.
 */
export type SearchGroup = "places" | "taluks" | "plan" | "events" | "pages";

export const GROUP_ORDER: readonly SearchGroup[] = [
  "places",
  "taluks",
  "plan",
  "events",
  "pages",
];

export type SearchDoc = {
  id: string;
  title: string;
  /** "Kittur Taluk", "Plan your trip" — shown under the title. */
  context: string;
  body: string;
  href: string;
  group: SearchGroup;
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
/**
 * Exported so `lib/local-guide` can recognise the same spellings without
 * pulling the whole index in. That index is built with next-intl's
 * `getTranslations`, which is server-only, and the local guide runs in the
 * browser — so it needs the spellings, not the index. One table either way.
 */
export const ALIASES: Record<string, string> = {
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
export const TALUK_ALIASES: Record<string, string> = {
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

/**
 * Built on the server so the client receives data, not the modules that
 * produce it — and so its copy comes from the catalogue like every other
 * string on the site. The translator is passed in because this reaches across
 * five namespaces: `search`, `common`, `nav`, `footer` and `planPages`.
 *
 * Place names, taluk names and destination summaries are NOT translated here:
 * they are the department's content, and their Kannada has to come from the
 * department. See `messages/README.md`.
 *
 * `<never>` below is not a placeholder: it is how you ask next-intl for the
 * ROOT translator, the one that takes full dotted keys. Left off, the generic
 * defaults to a namespace and every key in this file becomes a type error.
 */
type Translator = Awaited<ReturnType<typeof getTranslations<never>>>;

export function buildSearchIndex(t: Translator): SearchDoc[] {
  const docs: SearchDoc[] = [];

  for (const d of DESTINATIONS) {
    docs.push({
      id: `place:${d.slug}`,
      title: d.name,
      context: d.taluk ? t("search.talukTitle", { taluk: d.taluk }) : t("common.district"),
      body: [d.summary, d.officialCategory].filter(Boolean).join(" "),
      href: `/explore/${d.slug}`,
      group: "places",
      weight: d.annualVisitors ?? 0,
      alt: ALIASES[d.slug],
    });
  }

  for (const entry of taluks()) {
    docs.push({
      id: `taluk:${entry.taluk}`,
      title: t("search.talukTitle", { taluk: entry.taluk }),
      context: t("search.talukPlaceCount", { count: entry.count }),
      body: t("search.keywordsTaluk"),
      href: `/explore/taluk/${talukSlug(entry.taluk)}`,
      group: "taluks",
      weight: entry.count,
      alt: TALUK_ALIASES[entry.taluk],
    });
  }

  // The district itself, under every name it goes by. "Belgaum" is the
  // pre-2014 official spelling and is plausibly the most common single
  // query this site will ever receive; without this it matched nothing
  // useful at all.
  docs.push({
    id: "page:/explore#district",
    title: t("common.district"),
    context: t("search.districtContext", { count: taluks().length }),
    body: t("search.keywordsDistrict"),
    href: "/explore",
    group: "pages",
    weight: 0,
    alt: "belgaum belgaon venugrama velugrama belagaum",
  });

  for (const slug of PLAN_ORDER) {
    docs.push({
      id: `plan:${slug}`,
      title: `${t(`planPages.${slug}.title`)} ${t(`planPages.${slug}.titleItalic`)}`,
      context: t("search.contextPlan"),
      body: t(`planPages.${slug}.intro`),
      href: `/plan/${slug}`,
      group: "plan",
      weight: 0,
    });
  }

  for (const e of EVENTS.filter((x) => x.kind === "event")) {
    docs.push({
      id: `event:${e.slug}`,
      title: e.title,
      context: t("search.contextEvent"),
      body: t(`events.cards.${e.slug}.summary`),
      href: `/events/${e.slug}`,
      group: "events",
      weight: 0,
    });
  }

  // Titles reuse the navigation labels rather than restating them — these
  // results ARE those pages, and two keys for one label drift apart.
  const pages: [string, string, string][] = [
    [t("nav.explore"), t("search.pages.explore"), "/explore"],
    [t("footer.taluksNav"), t("search.pages.taluks"), "/explore/taluk"],
    [t("footer.heritage"), t("search.pages.heritage"), "/heritage"],
    [t("nav.events"), t("search.pages.events"), "/events"],
    [t("footer.stories"), t("search.pages.stories"), "/stories"],
    [t("nav.about"), t("search.pages.about"), "/about"],
    [t("footer.planNav"), t("search.pages.plan"), "/plan"],
  ];
  for (const [title, body, href] of pages) {
    docs.push({ id: `page:${href}`, title, context: t("search.contextPage"), body, href, group: "pages", weight: 0 });
  }

  return docs;
}
