/**
 * /interiors copy. The page's photos (hero, Spaces cards, gallery and rooms) come from Sanity
 * (spec 0001, step 8). The photo lists below are only the source for `npm run sanity:migrate`,
 * and go in the slice 4 cleanup.
 */
import { imageById, type ProjectImage } from "@/lib/projects";
import type { Site } from "@/sanity/lib/queries";

export type InteriorTag = "Living rooms" | "Bedrooms" | "Kitchens" | "Offices" | "Ceilings" | "Halls" | "Puja rooms";

/** Filter order. Puja rooms (one photo) shows under "All" only. */
const FILTERS: InteriorTag[] = ["Living rooms", "Bedrooms", "Kitchens", "Offices", "Ceilings", "Halls"];

/**
 * Extra interior photos in /public/interiors (from ABIS, mostly ~480px wide, so never used large).
 * Skipped from that set: s16-01 (person), s17-04/05/06 (furniture wrapped), the collages with text
 * labels (s20-08, s20-10, s21-13, s21-14, s21-17, s22-18, s22-19, s23-24/25/26, s24-27/28), and
 * s16-02 / s16-03 / s17-07 (same photos as 33-002 / 33-001 / 17-081). s20-09 is cropped to remove
 * its black frame and "Living room" label.
 */
const extraMeta: Record<string, { width: number; height: number; blurDataURL: string }> = {
  "s20-09": { width: 471, height: 290, blurDataURL: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAQAgCdASoMAAcAA4BaJaACdAD8LTchpX4AAPkrkYS7tqBZduQwQ/9tTDpGeyGcSeyyr4+5uRh2K+E3m/YLlfONyb2JgHwA" },
  "s20-11": { width: 473, height: 335, blurDataURL: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoMAAkAA4BaJQBOgCKKhGLjuHgA8pX30Lc5GY7Z39vbSRW57L5PrRns3VccMEQZiICoh9/xiLOfNoCVbVZ1AAAA" },
  "s20-12": { width: 475, height: 314, blurDataURL: "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAADwAQCdASoMAAgAA4BaJQBOgCIBgf4q3gAA/rY+rpbEexbwx0BJRMWq+K4oheY9j+XhwoYeSMd6C14Wqd4AAA==" },
  "s21-15": { width: 512, height: 313, blurDataURL: "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAADwAQCdASoMAAcAA4BaJYwCdAD0ShXnd4AA/P8O1/Z6+N1ND6gF6IakdLjRgQtHNCeifOu0kyG+OUkCe/467t0OuwgAAA==" },
  "s21-16": { width: 510, height: 333, blurDataURL: "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAADwAQCdASoMAAgAA4BaJZQCdADhhkggT/gA/I76mAr0TFbV4Ktv00tCKjDnFLlERrE6Tj+viOSE4dKBHl5P9TiNAAA=" },
  "s22-20": { width: 475, height: 316, blurDataURL: "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAADwAQCdASoMAAgAA4BaJYwCsADcVIEcWAAA/e+vkQeoa1Kz4mZLq9tVHq+7h3obH7INuuUhH3jX8GHtVEW9ORYWK2AAAA==" },
  "s22-21": { width: 478, height: 337, blurDataURL: "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADwAQCdASoMAAgAA4BaJZQCdADbTF3QLAAA/PMstPvr7BGqVeL+LxRvlEIxxSPN28JwitdJKafYhVzvfrQio/7B28HD6o4OZFKZgKmAWuuwAA==" },
  "s22-22": { width: 477, height: 310, blurDataURL: "data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAADQAQCdASoMAAgAA4BaJZwAAmiovHc3IAD+P+HnjWco8LKabke2/AJxwso/9MvPX/bIJEgtvLX/KQUAAAA=" },
  "s22-23": { width: 477, height: 337, blurDataURL: "data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAADQAQCdASoMAAkAA4BaJZQAAlxku/awAAD+rUJVBhZ8iF8izMNpX7ORtyHMo79No3eZY7OTzrjz319wAAA=" },
  "s24-29": { width: 233, height: 309, blurDataURL: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAQAgCdASoJAAwAA4BaJQBOgCPqVwDxRryAAP7T35OYB9L7qLLYwD0vn/Xyw+LT9y1R9DWPgRyJ9oi4Ffk6G7/srYmVoAAA" },
  "s24-30": { width: 251, height: 314, blurDataURL: "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAAAwAgCdASoKAAwAA4BaJYwCw7D0ZATVgMTJgAD+m6zp8EWcx+f1OZNz8ryaem6bhzjLOXsKosG9qXKS9iQgTIKH1oPjfSo3LwLq3qFeAqg/H+GUQFVfyLEosUAAAA==" },
  "s24-31": { width: 479, height: 310, blurDataURL: "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAADwAQCdASoMAAgAA4BaJQBOgCLr4eTyAEAA/gZqWNgI7Xd3gliqdb0Asw4jHFdeAmYMkPWGmjMZM0RftAPfETAA" },
};

const extraAlt: Record<string, string> = {
  "s20-09": "Living room with a grey sofa, wooden shelving, a patchwork armchair and a dining area by the windows",
  "s20-11": "Bedroom with dark wardrobes, a padded headboard and a cove-lit false ceiling",
  "s20-12": "Bedroom with full-height white wardrobes and an upholstered bed",
  "s21-15": "Living room with a dark corner sofa, patterned curtains and a lit false ceiling",
  "s21-16": "Living area with a feature wall, display niches and a black marble floor",
  "s22-20": "Bedroom corner with a study desk, wall shelves and a tall wardrobe",
  "s22-21": "Modular kitchen with wooden slatted partitions and a black granite counter",
  "s22-22": "Layered false ceiling with cove lighting and recessed spotlights",
  "s22-23": "Stepped false ceiling with warm cove lighting over a room with sheer curtains",
  "s24-29": "Office reception with a white counter, wooden slats and a green moss wall",
  "s24-30": "Office reception desk in front of a green moss wall and dark cabinets",
  "s24-31": "Open office with white desks, wall shelves and a wooden floor",
};

const extra = (id: string): ProjectImage => ({
  id,
  folder: "interiors",
  src: `/interiors/interior-${id}.webp`,
  ...extraMeta[id],
  category: "Interiors",
  location: null,
  status: null,
  watermark: null,
  alt: extraAlt[id],
});

const image = (id: string) => (id.startsWith("s") ? extra(id) : imageById(id));

/** Gallery photos, tagged by room: finished rooms only. Skipped from lib/projects: 17-078 / 17-079 /
 * 17-080 (furniture and stairs still wrapped), 20-088 (3D render), 16-075 / 19-086 (people),
 * 19-087 (exterior), 16-076 / 16-077 (same rooms as 33-002 / 33-001), 22-089 / 24-090. */
const tagged: [string, InteriorTag][] = [
  ["33-002", "Bedrooms"],
  ["s20-09", "Living rooms"],
  ["19-082", "Halls"],
  ["s24-30", "Offices"],
  ["33-003", "Living rooms"],
  ["s22-21", "Kitchens"],
  ["s20-11", "Bedrooms"],
  ["s22-22", "Ceilings"],
  ["33-001", "Bedrooms"],
  ["s21-15", "Living rooms"],
  ["19-084", "Halls"],
  ["s24-31", "Offices"],
  ["17-081", "Puja rooms"],
  ["s20-12", "Bedrooms"],
  ["s21-16", "Living rooms"],
  ["19-083", "Halls"],
  ["s22-23", "Ceilings"],
  ["s22-20", "Bedrooms"],
  ["s24-29", "Offices"],
  ["19-085", "Halls"],
];

export type InteriorImage = ProjectImage & { tag: InteriorTag };

export const interiorImages: InteriorImage[] = tagged.map(([id, tag]) => ({ ...image(id), tag }));

/**
 * The room filter pills for a gallery: the fixed order above, each only when at least one entry has
 * that room (spec 0002, AC-G5). "Puja rooms" is never a pill and shows under All only.
 */
export const interiorTagsOf = (images: { tag: string }[]): InteriorTag[] =>
  FILTERS.filter((t) => images.some((i) => i.tag === t));

/** Image for a "What we design" card (lib/projects id or an s-id from /public/interiors). */
export const interiorImage = image;

/** Brightest finished room (full-size photo; the small /public/interiors photos are never used here).
 * TODO(content): swap for a finished living room photo when ABIS sends a full-size one. */
export const interiorsHero = imageById("33-002");

/** The /interiors gallery copy (no settings), shared with the client gallery. */
export const interiorsGalleryCopy = {
  eyebrow: "Gallery",
  title: "Our interior work",
  all: "All",
  loadMore: "Load more",
  filterLabel: "Filter interiors",
};

export const getInteriorsContent = (site: Pick<Site, "responseTime">) => ({
  meta: {
    title: "Interior Design in Silchar | The ABIS Architects",
    description:
      "Interior design and execution in Silchar and across the Northeast: living rooms, bedrooms, modular kitchens, wardrobes and offices, designed in 3D and finished by our own team.",
  },
  hero: {
    eyebrow: "Interior design & execution",
    titleLead: "Interiors that feel",
    titleAccent: "like home.",
    lead: "We design and finish living rooms, bedrooms, kitchens and offices, with our own team from the first sketch to the last cushion.",
    estimate: "Get free estimate",
    gallery: "See our interiors",
    trust: "Completed interiors across Silchar, Hailakandi and Kolkata",
  },
  spaces: {
    eyebrow: "What we design",
    title: "Every room,",
    titleAccent: "one team.",
    // TODO(content): need a wardrobe photo to add a "Wardrobes & storage" card.
    items: [
      { title: "Living rooms", text: "False ceilings, feature walls, lighting and furniture that suit how your family lives.", image: "33-003" },
      { title: "Bedrooms", text: "Calm, warm rooms with beds, side tables and storage built to fit.", image: "33-001" },
      { title: "Modular kitchens", text: "Practical layouts, durable finishes and storage for Indian cooking.", image: "s22-21" },
      { title: "Offices & reception", text: "Receptions and workspaces planned for people, storage and your brand.", image: "s24-30" },
      { title: "Religious & community halls", text: "Prayer halls and community spaces with detailed ceilings and lighting.", image: "19-082" },
    ],
  },
  services: {
    eyebrow: "What we do",
    titleLead: "From plan to",
    titleAccent: "finished room.",
    lead: "One team handles the design, the drawings and the work on site, so nothing is lost between them.",
    items: [
      "Space planning and furniture layout",
      "3D views of every room before work starts",
      "False ceilings and lighting design",
      "Modular kitchens and wardrobes",
      "Custom furniture and woodwork",
      "Flooring, wall finishes and paint",
      "Electrical and plumbing coordination",
      "Site supervision through to handover",
    ],
  },
  gallery: interiorsGalleryCopy,
  process: {
    eyebrow: "How it works",
    titleLead: "Four simple",
    titleAccent: "steps.",
    steps: [
      { title: "Visit & measure", text: "We visit your home or site, take measurements and listen to what you need." },
      { title: "Design & 3D", text: "We plan the layout and show you every room in 3D before anything is made." },
      { title: "Quote & timeline", text: "You get a clear quote and timeline. Work starts only when you are happy." },
      { title: "Execution & handover", text: "Our own team builds, fits and finishes everything, then hands over a ready room." },
    ],
  },
  why: {
    eyebrow: "Why ABIS",
    titleLead: "Design and finish,",
    titleAccent: "under one roof.",
    items: [
      { title: "See it before it is built", text: "3D views of each room, so you choose finishes and colours with confidence." },
      { title: "Our own team on site", text: "Architects, designers and supervisors from one firm, from the first sketch to handover." },
      { title: "Built for local conditions", text: "Materials and finishes chosen for humidity, heat and heavy monsoon rain." },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Common questions",
    // TODO(content): ABIS to confirm these answers.
    items: [
      {
        q: "Do you do interiors for homes you did not build?",
        a: "Yes. We design and finish interiors for new and existing homes, flats and offices, whoever built them.",
      },
      {
        q: "How long does an interior project take?",
        a: "It depends on the size and scope. We share an approximate timeline with your quote, after we visit and measure the space.",
      },
      {
        q: "Can I see the design before work starts?",
        a: "Yes. We show you 3D views of each room and agree the design with you before anything is made or fitted.",
      },
    ],
  },
  cta: {
    titleLead: "Ready to transform",
    titleAccent: "your space?",
    text: `Tell us about your rooms and we'll get back to you ${site.responseTime}.`,
    estimate: "Get free estimate",
    whatsapp: "Chat on WhatsApp",
  },
});
