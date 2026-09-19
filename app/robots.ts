import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The chat endpoint costs money per request and the MCP endpoint is
      // for tools, not crawlers.
      disallow: ["/api/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
