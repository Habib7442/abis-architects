import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, projectId } from "../env";

/**
 * A Sanity image as the read functions return it (spec 0001: every image projection returns
 * `asset->{_id, url, metadata{lqip, dimensions}}` plus `crop`, `hotspot` and `alt`).
 * Plain data, so it can cross from a server page into a client component as a prop.
 */
export type SanityImageData = {
  asset: {
    _id: string;
    url: string;
    metadata: { lqip: string | null; dimensions: { width: number; height: number } };
  };
  crop: { top: number; bottom: number; left: number; right: number } | null;
  hotspot: { x: number; y: number; height: number; width: number } | null;
  alt: string;
};

const builder = createImageUrlBuilder({ projectId, dataset });

/**
 * CDN URL for one width (spec 0001, Image URL builder). `auto=format` serves AVIF or WebP.
 * With an `aspect`, the image is cropped to that shape; `@sanity/image-url` applies the stored
 * crop rectangle and hotspot (AC-8). Without one, the whole image is scaled down (`fit=max`).
 */
export function sanityImageUrl(
  image: SanityImageData,
  { width, quality, aspect }: { width: number; quality?: number; aspect?: number },
): string {
  let url = builder
    .image(image)
    .width(width)
    .quality(quality ?? 75)
    .auto("format")
    .fit(aspect ? "crop" : "max");
  if (aspect) url = url.height(Math.round(width / aspect));
  return url.url();
}

/** CSS `object-position` from the hotspot, for `fill` + cover images. Centre when there is none. */
export function hotspotPosition(image: SanityImageData): string {
  const h = image.hotspot;
  return h ? `${(h.x * 100).toFixed(2)}% ${(h.y * 100).toFixed(2)}%` : "50% 50%";
}
