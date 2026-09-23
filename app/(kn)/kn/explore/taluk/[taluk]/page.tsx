/**
 * `/kn/explore/taluk/[taluk]` — the Kannada twin of `app/(en)/explore/taluk/[taluk]/page.tsx`.
 *
 * The page body is not duplicated: this re-exports the English page under the
 * Kannada root layout, which supplies `lang="kn"`, the Kannada webfonts and
 * the Kannada metadata. As page bodies are converted to take a `lang` prop,
 * this file is where `lang="kn"` gets passed.
 *
 * Metadata goes through `toKannada()` — re-exporting it verbatim would point
 * every Kannada page's canonical at the English one.
 */

import type { Metadata } from "next";
import { toKannada } from "@/app/(kn)/knMeta";
import { generateMetadata as enMeta } from "@/app/(en)/explore/taluk/[taluk]/page";

export { default } from "@/app/(en)/explore/taluk/[taluk]/page";
export async function generateMetadata(
  props: Parameters<typeof enMeta>[0],
): Promise<Metadata> {
  return toKannada(await enMeta(props));
}
export { generateStaticParams } from "@/app/(en)/explore/taluk/[taluk]/page";
/* Load-bearing: without it an unknown slug renders instead of 404ing. */
export const dynamicParams = false;
