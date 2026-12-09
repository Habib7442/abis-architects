import type { CSSProperties } from "react";

export type WatermarkCorner = "tl" | "tr" | "bl" | "br";

export type GalleryCategory =
  | "Homes"
  | "Villas"
  | "Commercial & Hotels"
  | "Religious & Institutional"
  | "Interiors";

export const galleryCategories: GalleryCategory[] = [
  "Homes",
  "Villas",
  "Commercial & Hotels",
  "Religious & Institutional",
  "Interiors",
];

export type ProjectCategory = "Homes" | "Commercial" | "Religious" | "Interiors";
export const projectCategories: ProjectCategory[] = ["Homes", "Commercial", "Religious", "Interiors"];

export type ProjectStatus = "completed" | "under-construction";

export const galleryStatuses: ProjectStatus[] = ["completed", "under-construction"];

export const statusLabel: Record<ProjectStatus, string> = {
  completed: "Completed",
  "under-construction": "In progress",
};

export const projectStatusLabel = statusLabel;

export type ProjectImage = {
  id: string;
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
  category: GalleryCategory;
  location: string | null;
  status: ProjectStatus | null;
  watermark: WatermarkCorner | null;
  alt: string;
};

/** Scale factor that pushes corner watermarks out of frame on renders. */
export const WATERMARK_SCALE = 1.22;

const ORIGIN: Record<WatermarkCorner, string> = {
  tl: "100% 100%",
  tr: "0% 100%",
  bl: "100% 0%",
  br: "0% 0%",
};

/** CSS `objectPosition` and `transformOrigin` to crop a corner watermark out of a render. */
export function cropStyle(img: { watermark: WatermarkCorner | null }): CSSProperties | undefined {
  if (!img.watermark) return undefined;
  return { objectPosition: "50% 50%", transformOrigin: ORIGIN[img.watermark] };
}
