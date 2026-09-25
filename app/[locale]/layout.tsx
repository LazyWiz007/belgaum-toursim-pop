import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "../globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Nav } from "@/components/site/Nav";
import { AskBelagavi } from "@/components/ask/AskBelagavi";
import { Footer } from "@/components/site/Footer";
import { SiteSearch } from "@/components/search/SiteSearch";
import { buildSearchIndex } from "@/lib/search-index";
import { PLAN_ORDER } from "@/content/plan-pages";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { CLIENT_NAMESPACES, pickNamespaces } from "@/i18n/client-namespaces";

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
 * This is the ROOT layout, but it lives under a dynamic `[locale]` segment
 * on purpose (see `i18n/routing.ts`). Two things only a root layout may do
 * depend on the locale, so the locale must be a route fact above it:
 *
 * 1. `<html lang>` — a screen reader takes its pronunciation from the
 *    document language, so Kannada text announced as English is closer to
 *    unusable than to imperfect.
 * 2. Which message catalogue the whole tree renders from, resolved in
 *    `i18n/request.ts` from this segment.
 *
 * `generateStaticParams` + `enterLocale` (which calls `setRequestLocale`, see
 * `i18n/params.ts`) keep every page fully static: the locale is resolved at
 * build time, not per request. Today it yields one locale and the same 145
 * URLs as before; Phase 2 adds `"kn"` here and in `routing.locales`.
 *
 * The Noto Sans Kannada face was loaded here at three weights, on every
 * page, for zero rendered glyphs — the hero stopped showing Kannada script
 * and the language toggle was removed. It comes back with Kannada content,
 * scoped to `:lang(kn)`; until then it was pure cost. The `--font-kannada`
 * token went with it.
 */

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  const t = await getTranslations<"meta">({ locale, namespace: "meta" });

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("defaultTitle"),
      template: t("titleTemplate"),
    },
    description: t("description"),
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<LocaleParams>;
}>) {
  const locale = await enterLocale(params);
  // Root translator (`<never>`, see `lib/search-index.ts`): the search index
  // reaches across `search`, `common`, `nav` and `footer`, so it takes full
  // dotted keys rather than one namespace.
  const t = await getTranslations<never>();
  const messages = await getMessages();
  // Resolved here so `planPages` — five pages of copy — stays off the client.
  const planLinks = PLAN_ORDER.map((slug) => ({
    slug,
    label: `${t(`planPages.${slug}.title`)} ${t(`planPages.${slug}.titleItalic`)}`,
  }));

  return (
    <html lang={locale} className={`${cormorant.variable} ${manrope.variable}`}>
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
        {/* Only the namespaces client components actually use — see
            `i18n/client-namespaces.ts`. Passing nothing ships all 319
            strings to every visitor on every page. */}
        <NextIntlClientProvider messages={pickNamespaces(messages, CLIENT_NAMESPACES)}>
          <Nav />
          <div id="main" tabIndex={-1} className="focus:outline-none">
            {children}
          </div>
          <Footer planLinks={planLinks} />
          <AskBelagavi />
          {/* The index is built here, on the server, so the client gets
              data rather than the modules that produce it. */}
          <SiteSearch docs={buildSearchIndex(t)} />
        </NextIntlClientProvider>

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
