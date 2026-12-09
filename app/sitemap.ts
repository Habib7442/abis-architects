import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { siteUrl } from "@/lib/site";
import { sanityImageUrl } from "@/sanity/lib/image";
import { getProjects, getSite } from "@/sanity/lib/queries";

const abs = (path: string) => new URL(path, siteUrl).toString();
/** Next.js does not XML-escape `&` in `MetadataRoute.Sitemap` `images`; escape bare `&` for valid XML. */
const escapeXmlUrl = (url: string) => url.replace(/&(?!amp;|lt;|gt;|quot;|apos;|#)/g, "&amp;");

/**
 * Detailed XML sitemap at /sitemap.xml.
 * Includes every public canonical route (excluding /studio, /api/*, and /projects which redirects
 * to /construction), all flagship project pages, and their primary/gallery images.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const [site, projects] = await Promise.all([getSite(), getProjects()]);
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: abs("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [escapeXmlUrl(site.ogImage.url)],
    },
    {
      url: abs("/design"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      images: [escapeXmlUrl(sanityImageUrl(site.designHero, { width: 1200 }))],
    },
    {
      url: abs("/construction"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: abs("/interiors"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      images: [escapeXmlUrl(sanityImageUrl(site.interiorsHero, { width: 1200 }))],
    },
    {
      url: abs("/estimate"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: abs("/contact"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: abs("/about"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: abs("/media"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: abs("/privacy"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: abs("/terms"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => {
    const images = project.photos.map((photo) => escapeXmlUrl(sanityImageUrl(photo.image, { width: 1200 })));

    return {
      url: abs(`/projects/${project.slug}`),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
      ...(images.length > 0 ? { images } : {}),
    };
  });

  return [...staticRoutes, ...projectRoutes];
}
