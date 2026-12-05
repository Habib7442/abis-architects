/**
 * /media data: awards and videos. Add a new award by adding an object here; the
 * page lays them out automatically. Stand-in for Sanity `award` documents until the CMS exists.
 * The award titles must match `schemaName` in lib/site.ts (used in the JSON-LD `award`).
 */
import { onScreenVideos } from "@/lib/content/home";

export type MediaAward = {
  title: string;
  sub: string;
  description: string;
  year: string;
  /** Framed award photo, 4:5 (1122x1402). */
  image: { src: string; width: number; height: number; alt: string };
};

export const awards: MediaAward[] = [
  {
    title: "Excellence Award 2026",
    sub: "Architecture & Interior Design Excellence Awards · National Edition",
    description:
      "Presented to The ABIS Architects by Beginup Ventures India at the national edition of the Architecture & Interior Design Excellence Awards 2026.",
    year: "2026",
    image: {
      src: "/awards/excellence-award-2026.webp",
      width: 1122,
      height: 1402,
      alt: "The Architecture & Interior Design Excellence Award 2026 trophy presented to The ABIS Architects, in a lit glass case",
    },
  },
  {
    title: "BAIC Design Wall 2026",
    sub: "Among 100 architects of Northeast India",
    description:
      "Featured on the BAIC Design Wall, celebrating 100 architects shaping the built environment of Northeast India. Guwahati, 26 to 29 November 2026.",
    year: "2026",
    image: {
      src: "/awards/baic-design-wall-2026.webp",
      width: 1122,
      height: 1402,
      alt: "The BAIC Design Wall 2026 architect plaque, organised by the Barak Architecture & Interior Conclave, in a lit glass case",
    },
  },
];

/** The "On screen" videos are shared with the home page. */
export const videos = onScreenVideos;

export const mediaPage = {
  meta: {
    title: "Media & Awards | The ABIS Architects",
    description:
      "The ABIS Architects won the Architecture & Interior Design Excellence Award 2026 and was featured on the BAIC Design Wall 2026 among 100 architects of Northeast India.",
  },
  eyebrow: "Media & recognition",
  titleLead: "Recognised for",
  titleAccent: "what we build.",
  lead: "Awards, events and stories from our journey, designing and building across Silchar, the Northeast and Bengaluru.",
  awardsTitle: "Awards",
  follow: "Follow our projects as they happen",
};
