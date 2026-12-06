"use client";

import { MasonryGallery } from "@/components/projects/masonry-gallery";
import { designGalleryCopy, designTags, type DesignImage, type DesignTag } from "@/lib/content/design";
import type { SanityPhoto } from "@/sanity/lib/queries";

const g = designGalleryCopy;

/** Singular hover tag per type. */
const TAG_LABEL: Record<DesignTag, string> = { Homes: "Home", Villas: "Villa", Commercial: "Commercial", Religious: "Religious" };

/**
 * /design gallery: 3D renders in the shared masonry gallery, filtered by building type. The photos
 * come from Sanity (Show on: Design gallery), already in gallery order (`toDesignGallery`).
 */
export function DesignGallery({ images }: { images: DesignImage<SanityPhoto>[] }) {
  return (
    <MasonryGallery
      images={images}
      categories={designTags}
      categoryOf={(i) => i.tag}
      allLabel={g.all}
      pageSize={12}
      loadMoreLabel={g.loadMore}
      filterLabel={g.filterLabel}
      hoverTag={(i) => TAG_LABEL[i.tag]}
    />
  );
}
