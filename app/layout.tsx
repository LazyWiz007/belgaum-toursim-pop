import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/site/Nav";
import { AskBelagavi } from "@/components/ask/AskBelagavi";
import { Footer } from "@/components/site/Footer";
import { LanguageProvider } from "@/components/site/LanguageProvider";
import { SiteSearch } from "@/components/search/SiteSearch";
import { buildSearchIndex } from "@/lib/search-index";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_URL } from "@/lib/site-url";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

/*
 * The Noto Sans Kannada face was loaded here at three weights, on every
 * page, for zero rendered glyphs — the hero stopped showing Kannada script
 * and the language toggle was removed. It comes back with Kannada content;
 * until then it was pure cost. The `--font-kannada` token went with it.
 */

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Belagavi — Karnataka Tourism",
    template: "%s · Belagavi Tourism",
  },
  description:
    "Forts, basadis and the Western Ghats. Discover Belagavi district: its heritage, its landscapes and its food.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      {/* `suppressHydrationWarning` is for browser extensions, not for us.
          Grammarly and friends write attributes onto <body> (
          `data-gr-ext-installed`, `data-new-gr-c-s-check-loaded`) before React
          hydrates, which React then reports as a mismatch. It applies one level
          deep — this element's own attributes only — so real mismatches in the
          tree below are still reported. */}
      {/* Nav and the assistant live in the layout, not on each page.
          The App Router keeps a layout mounted across navigations, so a
          visitor mid-conversation with Ask Belagavi can click through to a
          destination page and the conversation is still there. Rendered per
          page (or linked with plain <a>) it would be destroyed on every
          click, which on this site would be the worst possible trade. */}
      <body suppressHydrationWarning>
        {/* First thing in the tab order. Without it a keyboard visitor tabs
            the whole masthead and six nav links on every single page before
            reaching content.

            `tabIndex={-1}` on the target is load-bearing: several browsers
            move the visual viewport on a fragment jump but leave focus in
            the link, so the next Tab goes back into the nav. The wrapper
            exists so this is one change rather than an id on all 17 pages. */}
        <LanguageProvider>
          <Nav />
          <div id="main" tabIndex={-1} className="focus:outline-none">
            {children}
          </div>
          <Footer />
          <AskBelagavi />
          {/* The index is built here, on the server, so the client gets
              data rather than the modules that produce it. */}
          <SiteSearch docs={buildSearchIndex()} />
        </LanguageProvider>

        {/* Vercel Analytics and Speed Insights.
 
            Both are cookieless and collect no personal data — no visitor
            identifiers, nothing that needs a consent banner, which matters
            on a government site and is why they are acceptable here at all.
            Speed Insights reports real Core Web Vitals from actual visitors,
            which is the only way to know whether a 45 MB video hero and an
            88 KB /explore page behave acceptably on an Indian mobile
            connection — a lab score on this machine cannot tell us that.

            Both no-op outside Vercel, so they cost nothing in development. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
