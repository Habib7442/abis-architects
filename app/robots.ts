import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * Robots rules at /robots.txt for Google Search Console and other crawlers.
 * Disallows Sanity Studio and internal API routes; points to the XML sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/studio", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
