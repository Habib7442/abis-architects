"use client";

import { MasonryGallery } from "@/components/projects/masonry-gallery";
import { interiorsGalleryCopy, type InteriorTag } from "@/lib/content/interiors";
import type { InteriorsPageData } from "@/sanity/lib/queries";

const g = interiorsGalleryCopy;

/**
 * /interiors gallery: the shared masonry gallery, filtered by room tag, in a uniform 4:3 grid
 * (12, then Load more). Photos, order and rooms come from `interiorsPage.gallery` (spec 0002).
 */
export function InteriorsGallery({ images, tags }: { images: InteriorsPageData["gallery"]; tags: InteriorTag[] }) {
  return (
    <MasonryGallery
      images={images}
      categories={tags}
      categoryOf={(i) => i.tag}
      allLabel={g.all}
      pageSize={12}
      uniform
      loadMoreLabel={g.loadMore}
      filterLabel={g.filterLabel}
    />
  );
}
