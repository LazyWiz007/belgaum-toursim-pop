import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const base = SITE_URL;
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
