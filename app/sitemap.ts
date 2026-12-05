import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { flagshipImages, flagships } from "@/lib/projects";
import { siteUrl } from "@/lib/site";
import { sanityImageUrl } from "@/sanity/lib/image";
import { getPhotosByLegacyId, getSite } from "@/sanity/lib/queries";

const abs = (path: string) => new URL(path, siteUrl).toString();

/**
 * Detailed XML sitemap at /sitemap.xml.
 * Includes every public canonical route (excluding /studio, /api/*, and /projects which redirects
 * to /construction), all flagship project pages, and their primary/gallery images.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const allFlagshipIds = Array.from(new Set(flagships.flatMap((p) => p.imageIds)));
  const [site, sanityPhotos] = await Promise.all([getSite(), getPhotosByLegacyId(allFlagshipIds)]);

  const photoById = new Map(sanityPhotos.map((p) => [p.id, p]));
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: abs("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [site.ogImage.url],
    },
    {
      url: abs("/design"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      images: [sanityImageUrl(site.designHero, { width: 1200 })],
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
      images: [sanityImageUrl(site.interiorsHero, { width: 1200 })],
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

  const projectRoutes: MetadataRoute.Sitemap = flagships.map((project) => {
    const fallbackImages = flagshipImages(project);
    const images = project.imageIds
      .map((id, index) => {
        const sanityPhoto = photoById.get(id);
        if (sanityPhoto) {
          return sanityImageUrl(sanityPhoto.image, { width: 1200 });
        }
        const fallback = fallbackImages[index];
        return fallback ? abs(fallback.src) : null;
      })
      .filter((url): url is string => Boolean(url));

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
