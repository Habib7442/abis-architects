/**
 * /design copy and the 3D render gallery. Stand-in for the Sanity `service` document
 * (slug "design") until the CMS exists (prompts/017).
 */
import { allImages, imageById, type ProjectImage } from "@/lib/projects";
import type { Site } from "@/sanity/lib/queries";

export type DesignTag = "Homes" | "Villas" | "Commercial" | "Religious";
export const designTags: DesignTag[] = ["Homes", "Villas", "Commercial", "Religious"];

const TAG: Record<string, DesignTag> = {
  Homes: "Homes",
  Villas: "Villas",
  "Commercial & Hotels": "Commercial",
  "Religious & Institutional": "Religious",
};

/** 3D renders only: slide folders 03 to 15 (posters, collages and the logo are already skipped in lib/projects). */
const RENDER_SLIDES = ["03", "04", "05", "06", "07", "09", "10", "12", "13", "14", "15"];

/** A gallery photo with its /design filter tag. */
export type DesignImage<T extends { category: string } = ProjectImage> = T & { tag: DesignTag };

/**
 * The /design gallery order (spec 0001, Value sourcing): photos tagged by building type, then a
 * round robin across the four types so "All" opens with a mix, not 30 houses in a row. Within a
 * type the input order is kept (drag order in Sanity). Photos of other categories are left out.
 */
export function toDesignGallery<T extends { category: string }>(images: T[]): DesignImage<T>[] {
  const tagged = images.flatMap((i) => (TAG[i.category] ? [{ ...i, tag: TAG[i.category] }] : []));
  const groups = designTags.map((t) => tagged.filter((i) => i.tag === t));
  const out: DesignImage<T>[] = [];
  for (let i = 0; out.length < tagged.length; i++) groups.forEach((g) => g[i] && out.push(g[i]));
  return out;
}

// TODO(cleanup): the two lists below only feed scripts/sanity (migrate, check-uploads); the site
// reads Sanity. Delete them with the rest of the migrated data (spec 0001 task 15).
export const designImages: DesignImage[] = toDesignGallery(allImages.filter((i) => RENDER_SLIDES.includes(i.folder.slice(0, 2))));

/** Dusk render; its watermark is cropped out with cropStyle. */
export const designHero = imageById("10-044");

/** The /design gallery copy (no settings), shared with the client gallery. */
export const designGalleryCopy = {
  eyebrow: "3D design gallery",
  title: "Designs we've drawn",
  all: "All",
  loadMore: "Load more",
  filterLabel: "Filter designs",
};

export const getDesignContent = (site: Pick<Site, "designsDelivered" | "architectLicences">) => ({
  meta: {
    title: "Architectural Design & 3D Planning in Silchar | The ABIS Architects",
    description:
      "Floor plans, elevations, 3D views and working drawings by registered architects from NIT Trichy and IIT Bombay. Homes, villas, commercial and religious buildings across Silchar and the Northeast.",
  },
  hero: {
    eyebrow: "Architecture & 3D design",
    titleLead: "See your home",
    titleAccent: "before it's built.",
    lead: "Floor plans, elevations, 3D views and drawings by registered architects from NIT Trichy and IIT Bombay.",
    estimate: "Get your design started",
    gallery: "See our designs",
  },
  deliverables: {
    eyebrow: "What you get",
    titleLead: "Everything you need",
    titleAccent: "to build.",
    items: [
      { icon: "map", title: "Site visit & plot study", text: "We study your plot, its shape, direction and surroundings." },
      { icon: "plan", title: "Floor plans", text: "Room layouts planned around your family and budget." },
      { icon: "elevation", title: "Front elevation", text: "How your building looks from outside, in detail." },
      { icon: "cube", title: "3D views", text: "Realistic day and night views, so you can make changes before work starts." },
      { icon: "drawings", title: "Working & structural drawings", text: "Detailed drawings your builder can follow on site." },
      { icon: "sofa", title: "Interior design (optional)", text: "Plan the inside along with the building." },
    ],
  },
  audience: {
    eyebrow: "Who it's for",
    items: ["Building a new home", "Already have a contractor", "Planning a hotel, shop or office"],
  },
  gallery: designGalleryCopy,
  process: {
    eyebrow: "How design works",
    titleLead: "Four steps from",
    titleAccent: "vision to handover.",
    steps: [
      {
        title: "Consultation & Site Assessment",
        text: "We begin by understanding your vision, requirements and budget. Our team visits the site, takes necessary measurements and assesses the project before planning begins.",
      },
      {
        title: "Architectural Design & 3D Visualisation",
        text: "We transform your ideas into practical architectural plans and detailed 3D visualisations.",
      },
      {
        title: "Detailed Estimation & Project Planning",
        text: "We provide a transparent cost estimate, material specifications and a realistic project timeline, ensuring clarity and confidence before execution begins.",
      },
      {
        title: "Construction & Final Handover",
        text: "From foundation to finishing, our team manages every stage of construction with a focus on quality, precision and timely execution. We hand over a thoughtfully designed and professionally constructed home, ready for you to live in.",
      },
    ],
  },
  why: {
    eyebrow: "Why our designs",
    titleLead: "Designed by",
    titleAccent: "architects.",
    points: [
      "Registered with the Council of Architecture",
      "NIT Trichy & IIT Bombay alumni",
      "Experience with Fumihiko Maki and B.V. Doshi",
      `${site.designsDelivered}+ designs delivered`,
    ],
    licences: `Architect licences ${site.architectLicences.join(" · ")}`,
  },
  next: {
    titleLead: "Want us to",
    titleAccent: "build it too?",
    text: "The same team that draws your home can build it, so the design is followed on site.",
    construction: "See our construction",
    estimate: "Get free estimate",
  },
  faq: {
    eyebrow: "FAQ",
    title: "Common questions",
    items: [
      { q: "Can I hire you only for design?", a: "Yes. You can take our design and drawings and build with any contractor." },
      // TODO(content): confirm with ABIS whether they help with building approvals. Hidden until answered.
      { q: "Do you help with building approvals?", a: null },
      { q: "Can I make changes to the design?", a: "Yes. We refine the plan with you before finalising the drawings." },
    ] as { q: string; a: string | null }[],
  },
});
