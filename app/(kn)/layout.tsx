import type { Metadata } from "next";
import "../globals.css";
import { cormorant, manrope, notoSerifKannada, notoSansKannada } from "../fonts";
import { SiteShell } from "@/components/site/SiteShell";
import { rootMetadata } from "../siteMetadata";

/**
 * Kannada root layout — serves everything under `/kn`.
 *
 * `lang="kn"` is on the document, not on a wrapper. A screen reader picks its
 * voice and its pronunciation rules from the document language, so Kannada
 * text announced as English is closer to unusable than to imperfect.
 *
 * The Latin faces are still loaded: place names, the department's name and
 * every proper noun stay in Latin script inside the Kannada text, which is
 * normal practice on Indian government sites and is what
 * `scripts/translate.mjs` deliberately produces.
 */
export const metadata: Metadata = rootMetadata("kn");

export default function KannadaRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="kn"
      className={`${cormorant.variable} ${manrope.variable} ${notoSerifKannada.variable} ${notoSansKannada.variable}`}
    >
      <SiteShell lang="kn">{children}</SiteShell>
    </html>
  );
}
