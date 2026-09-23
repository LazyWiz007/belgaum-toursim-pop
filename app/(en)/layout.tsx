import type { Metadata } from "next";
import "../globals.css";
import { cormorant, manrope } from "../fonts";
import { SiteShell } from "@/components/site/SiteShell";
import { rootMetadata } from "../siteMetadata";

/**
 * English root layout — serves `/`, `/explore`, and everything else without a
 * prefix. See `components/site/SiteShell.tsx` for why there are two roots.
 *
 * The Kannada `--font-kannada-*` variables are not defined here, so no rule on
 * an English page ever resolves to those faces. Next bundles every `@font-face`
 * into one stylesheet, so the declarations are present on both documents — but
 * a browser only fetches a font file when something actually renders in it, so
 * an English visitor downloads no Kannada bytes.
 */
export const metadata: Metadata = rootMetadata("en");

export default function EnglishRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      <SiteShell lang="en">{children}</SiteShell>
    </html>
  );
}
