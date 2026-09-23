import type { Lang } from "@/lib/i18n";
import { Nav } from "@/components/site/Nav";
import { AskBelagavi } from "@/components/ask/AskBelagavi";
import { Footer } from "@/components/site/Footer";
import { LanguageProvider } from "@/components/site/LanguageProvider";
import { SiteSearch } from "@/components/search/SiteSearch";
import { buildSearchIndex } from "@/lib/search-index";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/**
 * Everything inside <body>, shared by both root layouts.
 *
 * There are two root layouts — `app/(en)/layout.tsx` and
 * `app/(kn)/layout.tsx` — because `<html lang>` has to be a real attribute on
 * a real document and only a root layout may render `<html>`. A single layout
 * cannot do it: the language is a route fact and the root layout sits above
 * the segment that carries it.
 *
 * Route groups give us two roots without putting `(en)` in any URL, so
 * English keeps `/explore` and Kannada gets `/kn/explore`. The cost is that
 * moving between them is a full document load rather than a client
 * navigation — which for a language switch is the correct behaviour anyway.
 *
 * This component exists so that cost is paid once instead of the entire
 * layout being written out twice and drifting.
 */
export function SiteShell({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return (
    /* `suppressHydrationWarning` is for browser extensions, not for us.
       Grammarly and friends write attributes onto <body>
       (`data-gr-ext-installed`, `data-new-gr-c-s-check-loaded`) before React
       hydrates, which React then reports as a mismatch. It applies one level
       deep — this element's own attributes only — so real mismatches in the
       tree below are still reported. */
    <body suppressHydrationWarning>
      {/* Nav and the assistant live in the layout, not on each page.
          The App Router keeps a layout mounted across navigations, so a
          visitor mid-conversation with Ask Belagavi can click through to a
          destination page and the conversation is still there. Rendered per
          page (or linked with plain <a>) it would be destroyed on every
          click, which on this site would be the worst possible trade. */}
      {/* The route decides the language; the provider just hands it to the
          client components that need it, so `useLang()` keeps working. */}
      <LanguageProvider lang={lang}>
        {/* First thing in the tab order. Without it a keyboard visitor tabs
            the whole masthead and every nav link on every single page before
            reaching content.

            `tabIndex={-1}` on the target is load-bearing: several browsers
            move the visual viewport on a fragment jump but leave focus in
            the link, so the next Tab goes back into the nav. The wrapper
            exists so this is one change rather than an id on all 17 pages. */}
        <Nav />
        <div id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </div>
        <Footer />
        <AskBelagavi />
        {/* The index is built here, on the server, so the client gets data
            rather than the modules that produce it. */}
        <SiteSearch docs={buildSearchIndex()} />
      </LanguageProvider>

      {/* Vercel Analytics and Speed Insights.

          Both are cookieless and collect no personal data — no visitor
          identifiers, nothing that needs a consent banner, which matters on a
          government site and is why they are acceptable here at all. Speed
          Insights reports real Core Web Vitals from actual visitors, which is
          the only way to know whether a 45 MB video hero and an 88 KB
          /explore page behave acceptably on an Indian mobile connection — a
          lab score on this machine cannot tell us that.

          Both no-op outside Vercel, so they cost nothing in development. */}
      <Analytics />
      <SpeedInsights />
    </body>
  );
}
