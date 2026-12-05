"use client";

import { MasonryGallery } from "@/components/projects/masonry-gallery";
import { designGalleryCopy, designImages, designTags, type DesignImage, type DesignTag } from "@/lib/content/design";

const g = designGalleryCopy;

/** Singular hover tag per type. */
const TAG_LABEL: Record<DesignTag, string> = { Homes: "Home", Villas: "Villa", Commercial: "Commercial", Religious: "Religious" };

/** /design gallery: 3D renders in the shared masonry gallery, filtered by building type. */
export function DesignGallery() {
  return (
    <MasonryGallery
      images={designImages}
      categories={designTags}
      categoryOf={(i) => (i as DesignImage).tag}
      allLabel={g.all}
      pageSize={12}
      loadMoreLabel={g.loadMore}
      filterLabel={g.filterLabel}
      hoverTag={(i) => TAG_LABEL[(i as DesignImage).tag]}
    />
  );
}
