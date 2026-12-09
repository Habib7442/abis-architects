/**
 * /interiors copy. The page's photos (hero, Spaces cards, gallery and rooms) come from Sanity
 * (spec 0001, step 8).
 */
import type { ProjectImage } from "@/lib/project-types";
import type { Site } from "@/sanity/lib/queries";

export type InteriorTag = "Living rooms" | "Bedrooms" | "Kitchens" | "Offices" | "Ceilings" | "Halls" | "Puja rooms";

/** Filter order. Puja rooms (one photo) shows under "All" only. */
const FILTERS: InteriorTag[] = ["Living rooms", "Bedrooms", "Kitchens", "Offices", "Ceilings", "Halls"];

export type InteriorImage = ProjectImage & { tag: InteriorTag };

/**
 * The room filter pills for a gallery: the fixed order above, each only when at least one entry has
 * that room (spec 0002, AC-G5). "Puja rooms" is never a pill and shows under All only.
 */
export const interiorTagsOf = (images: { tag: string }[]): InteriorTag[] =>
  FILTERS.filter((t) => images.some((i) => i.tag === t));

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
