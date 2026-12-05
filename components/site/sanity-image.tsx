"use client";

import Image, { type ImageProps } from "next/image";
import { hotspotPosition, sanityImageUrl, type SanityImageData } from "@/sanity/lib/image";

type Props = Omit<ImageProps, "src" | "alt" | "loader" | "width" | "height" | "placeholder" | "blurDataURL"> & {
  image: SanityImageData;
  /** Defaults to the image's own alt text. */
  alt?: string;
};

/**
 * `next/image` for a Sanity image (spec 0001, AC-8). The loader asks the Sanity CDN for the exact
 * width `sizes` picks, in AVIF or WebP. Width and height come from the asset metadata, so the box
 * is reserved before the image loads (no layout shift), and the LQIP is the blur placeholder.
 * With `fill`, the hotspot sets `object-position` unless the caller passes its own.
 */
export function SanityImage({ image, alt, fill, style, ...rest }: Props) {
  const { width, height } = image.asset.metadata.dimensions;
  const lqip = image.asset.metadata.lqip;
  return (
    <Image
      {...rest}
      src={image.asset.url}
      alt={alt ?? image.alt}
      loader={({ width: w, quality }) => sanityImageUrl(image, { width: w, quality })}
      {...(fill ? { fill: true } : { width, height })}
      {...(lqip ? { placeholder: "blur" as const, blurDataURL: lqip } : {})}
      style={fill ? { objectPosition: hotspotPosition(image), ...style } : style}
    />
  );
}
