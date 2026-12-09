/**
 * Fixed option lists shared by the schemas (spec 0001, Data model sketch). The values match the
 * strings the site code uses today (lib/projects.ts, lib/content/interiors.ts), so the read
 * functions can map documents to today's shapes without translating them.
 */

/** Gallery category of a photo. Same values as `GalleryCategory` in lib/projects.ts. */
export const PHOTO_CATEGORIES = [
  "Homes",
  "Villas",
  "Commercial & Hotels",
  "Religious & Institutional",
  "Interiors",
] as const;

/** Category for home showcase cards. Same values as `ProjectCategory` in lib/content/projects.ts. */
export const SHOWCASE_CATEGORIES = ["Homes", "Commercial", "Religious", "Interiors"] as const;

/** Category for flagship projects. */
export const PROJECT_CATEGORIES = ["Villas", "Homes", "Commercial", "Religious", "Institutional", "Interiors"] as const;

/** Estimator pre-selection type for flagship projects. */
export const ESTIMATE_TYPES = ["villa", "religious", "institutional", "hotel", "home", "commercial"] as const;

/**
 * Photo locations: the distinct values in today's data (Silchar, Hailakandi) plus the service
 * cities, with "Other". Empty means no location is shown, as today.
 */
export const PHOTO_LOCATIONS = [
  "Silchar",
  "Hailakandi",
  "Karimganj",
  "Guwahati",
  "Aizawl",
  "Itanagar",
  "Kolkata",
  "Bengaluru",
  "Other",
] as const;

/** Same values as `ProjectStatus` in lib/projects.ts. */
export const PHOTO_STATUSES = [
  { title: "Completed", value: "completed" },
  { title: "Under construction", value: "under-construction" },
];

/** Render or site photo. Drives the "3D design" alt wording, the /design filter and watermark handling. */
export const PHOTO_KINDS = [
  { title: "Render (3D design)", value: "render" },
  { title: "Site photo", value: "site" },
];

/** The corner holding the ABIS watermark on a render. Corner values match `WatermarkCorner`. */
export const WATERMARK_CORNERS = [
  { title: "None", value: "none" },
  { title: "Top left", value: "tl" },
  { title: "Top right", value: "tr" },
  { title: "Bottom left", value: "bl" },
  { title: "Bottom right", value: "br" },
];

/** Where a photo appears through the shared drag order. The interiors gallery is not here (spec 0002). */
export const SHOW_ON = [
  { title: "Projects gallery (/construction)", value: "projects" },
  { title: "Design gallery (/design)", value: "design" },
];

/** Room tags for interiors gallery entries. Same values as `InteriorTag` in lib/content/interiors.ts. */
export const INTERIOR_ROOMS = [
  "Living rooms",
  "Bedrooms",
  "Kitchens",
  "Offices",
  "Ceilings",
  "Halls",
  "Puja rooms",
] as const;

/**
 * The five Spaces card titles on /interiors. The card text stays in lib/content/interiors.ts and is
 * matched by title, so the title is picked from this list rather than typed.
 */
export const INTERIOR_SPACES = [
  "Living rooms",
  "Bedrooms",
  "Modular kitchens",
  "Offices & reception",
  "Religious & community halls",
] as const;

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
