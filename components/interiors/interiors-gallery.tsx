"use client";

import { MasonryGallery } from "@/components/projects/masonry-gallery";
import { interiorsGalleryCopy, interiorImages, interiorTags, type InteriorImage } from "@/lib/content/interiors";

const g = interiorsGalleryCopy;

/** /interiors gallery: the shared masonry gallery, filtered by room tag, in a uniform 4:3 grid (12, then Load more). */
export function InteriorsGallery() {
  return (
    <MasonryGallery
      images={interiorImages}
      categories={interiorTags}
      categoryOf={(i) => (i as InteriorImage).tag}
      allLabel={g.all}
      pageSize={12}
      uniform
      loadMoreLabel={g.loadMore}
      filterLabel={g.filterLabel}
    />
  );
}
