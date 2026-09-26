import type { Messages } from "next-intl";

/**
 * The namespaces that reach the browser.
 *
 * `NextIntlClientProvider` serialises whatever it is given into the RSC
 * payload of every page. Given nothing, it inherits the entire catalogue —
 * 319 strings, of which client components use 150. The rest is text only ever
 * rendered on the server, shipped to every visitor on every page for nothing.
 * That matters here more than the number suggests: this is a government
 * tourism site whose visitors are mostly on Indian mobile connections.
 *
 * ⚠️ **A namespace missing from this list is a runtime error, not a blank.**
 * `useTranslations("plan")` in a client component throws if `plan` was not
 * passed. Types cannot catch it — the catalogue type is complete either way —
 * so `npm run check:i18n` walks every `"use client"` file and fails the build
 * if it uses a namespace this list omits. Add the namespace here rather than
 * removing the check.
 *
 * Server components are unaffected: they read the request config directly,
 * not this.
 */
export const CLIENT_NAMESPACES = [
  "ask",
  "askAbout",
  "categories",
  "common",
  "experiences",
  "films",
  "filters",
  "footer",
  "hero",
  "masthead",
  "mediaAlt",
  "nav",
  "quickView",
  "search",
  "textSize",
] as const satisfies readonly (keyof Messages)[];

/**
 * `pick`, without pulling in lodash for four lines.
 *
 * Generic in the key rather than taking `keyof Messages`: indexing with a
 * union widens the value to a union of every namespace's shape, which then
 * assigns back to none of them.
 */
export function pickNamespaces<K extends keyof Messages>(
  messages: Messages,
  namespaces: readonly K[],
): Pick<Messages, K> {
  const out = {} as Pick<Messages, K>;
  for (const ns of namespaces) out[ns] = messages[ns];
  return out;
}
