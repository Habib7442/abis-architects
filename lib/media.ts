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
  {
    title: "Design Legends 2026",
    sub: "Wall of Fame & Roll of Honour · Durian × Sarda Associates",
    description:
      "Honoured on the Design Legends Wall of Fame (27 November 2026), presented by Durian Decorative Laminates and Sarda Associates with Surfaces Reporter as knowledge partner.",
    year: "2026",
    image: {
      src: "/awards/events/design-legends-roll-of-honour-2026.jpg",
      width: 1200,
      height: 1600,
      alt: "Ar. Abhijit Das standing in front of the Design Legends Roll of Honour and Wall of Fame on 27 November 2026",
    },
  },
  {
    title: "Barak Awards 2024",
    sub: "3rd Edition · The Indian Awaz Foundation",
    description:
      "Ar. Abhijit Das nominated at the 3rd Edition of the Barak Awards 2024, celebrating excellence across Barak Valley.",
    year: "2024",
    image: {
      src: "/awards/events/barak-awards-2024.jpg",
      width: 1080,
      height: 1080,
      alt: "Barak Awards 2024 3rd Edition nominee feature for Ar. Abhijit Das by The Indian Awaz",
    },
  },
];

export type AwardMoment = {
  src: string;
  title: string;
  event: string;
  year: string;
  alt: string;
};

export const awardMoments: AwardMoment[] = [
  {
    src: "/awards/events/excellence-trophy-closeup-2026.jpg",
    title: "National Edition 2026 trophy",
    event: "Excellence Awards · Beginup Ventures",
    year: "2026",
    alt: "Architecture and Interior Design Excellence Awards 2026 National Edition trophy presented to The ABIS Architects",
  },
  {
    src: "/awards/events/certificate-recognition-firm-2026.jpg",
    title: "Design Firm of the Year 2026",
    event: "Excellence Awards · Taj West End",
    year: "2026",
    alt: "Certificate of Recognition for Futuristic and Innovative Architecture and Interior Design Firm of the Year 2026 presented to The ABIS Architects",
  },
  {
    src: "/awards/events/certificate-abhijit-das-2026.jpg",
    title: "Special Award: Ar. Abhijit Das",
    event: "Trusted & Innovative Architect 2026",
    year: "2026",
    alt: "Special Awards certificate presented to Ar. Abhijit Das, The ABIS Architects, as Trusted and Innovative Architect and Designer of the Year 2026, India",
  },
  {
    src: "/awards/events/certificate-biswajit-das-2026.jpg",
    title: "Special Award: Ar. Biswajit Das",
    event: "Trusted & Innovative Architect 2026",
    year: "2026",
    alt: "Special Awards certificate presented to Ar. Biswajit Das, The ABIS Architects, as Trusted and Innovative Architect and Designer of the Year 2026, India",
  },
  {
    src: "/awards/events/excellence-trophy-certificates-2026.jpg",
    title: "Trophy & Special Awards certificates",
    event: "Excellence Awards · Taj West End",
    year: "2026",
    alt: "Architecture and Interior Design Excellence Awards 2026 trophy and Special Awards certificates for Ar. Abhijit Das and Ar. Biswajit Das",
  },
  {
    src: "/awards/events/excellence-founders-certificates-2026.jpg",
    title: "Founders with Special Awards",
    event: "Excellence Awards · Taj West End",
    year: "2026",
    alt: "Ar. Biswajit Das and Ar. Abhijit Das holding their Trusted and Innovative Architect and Designer of the Year 2026 certificates and trophy",
  },
  {
    src: "/awards/events/excellence-winner-2026.jpg",
    title: "National Edition 2026 Winner",
    event: "Excellence Awards · Bengaluru",
    year: "2026",
    alt: "National Edition 2026 Architecture and Interior Design Excellence Awards winner announcement for Abhijit Das and Biswajit Das",
  },
  {
    src: "/awards/events/excellence-invitation-2026.jpg",
    title: "National Edition Special Invitation",
    event: "Excellence Awards · 9 Apr 2026",
    year: "2026",
    alt: "Special Invitation to The ABIS Architects for the Architecture and Interior Design Excellence Awards 2026 at Taj West End Bengaluru",
  },
  {
    src: "/awards/events/design-legends-award-box-2026.jpg",
    title: "Design Legends presentation box",
    event: "Design Legends · Durian × Sarda Associates",
    year: "2026",
    alt: "Durian Decorative Laminates and Sarda Associates Design Legends presentation box",
  },
  {
    src: "/awards/events/design-legends-stage-2026.jpg",
    title: "Design Legends stage honour",
    event: "Design Legends · 27 Nov 2026",
    year: "2026",
    alt: "Ar. Abhijit Das receiving the Design Legends honour on stage",
  },
  {
    src: "/awards/events/design-legends-backdrop-2026.jpg",
    title: "Design Legends × Surfaces Reporter",
    event: "Design Legends · 27 Nov 2026",
    year: "2026",
    alt: "Ar. Abhijit Das at the Design Legends, Durian and Surfaces Reporter backdrop",
  },
  {
    src: "/awards/events/baic-expo-stage-plaque-2026.jpg",
    title: "Receiving the BAIC Design Wall plaque",
    event: "BAIC Expo 2026 · Guwahati",
    year: "2026",
    alt: "Ar. Abhijit Das on stage holding the BAIC Design Wall 2026 Architect plaque",
  },
  {
    src: "/awards/events/baic-expo-stage-handover-2026.jpg",
    title: "BAIC Design Wall stage handover",
    event: "BAIC Expo 2026 · Guwahati",
    year: "2026",
    alt: "Ar. Abhijit Das receiving the BAIC Design Wall 2026 plaque on stage",
  },
  {
    src: "/awards/events/baic-expo-arch-2026.jpg",
    title: "BAIC 3rd Edition entrance",
    event: "BAIC Expo 2026 · 26 to 29 Nov",
    year: "2026",
    alt: "Ar. Abhijit Das as a Special Invitee under the BAIC 3rd Edition arch at AEI Chandmari Ground, Guwahati",
  },
  {
    src: "/awards/events/baic-expo-red-carpet-2026.jpg",
    title: "BAIC × Fuloni red carpet",
    event: "BAIC Expo 2026 · Guwahati",
    year: "2026",
    alt: "Ar. Abhijit Das on the BAIC Expo 2026 red carpet wearing the Special Invitee sash",
  },
  {
    src: "/awards/events/baic-expo-felicitation-2026.jpg",
    title: "BAIC stage felicitation",
    event: "BAIC Expo 2026 · Guwahati",
    year: "2026",
    alt: "Ar. Abhijit Das receiving a sapling during the BAIC Expo 2026 felicitation",
  },
  {
    src: "/awards/events/baic-expo-gamosa-2026.jpg",
    title: "Gamosa felicitation at BAIC",
    event: "BAIC Expo 2026 · Guwahati",
    year: "2026",
    alt: "Ar. Abhijit Das being felicitated with an Assamese gamosa on stage at BAIC Expo 2026",
  },
  {
    src: "/awards/events/baic-expo-stage-1-2026.jpg",
    title: "Architects on stage at BAIC",
    event: "BAIC Expo 2026 · Guwahati",
    year: "2026",
    alt: "Felicitation ceremony on the main stage at BAIC Expo 2026",
  },
  {
    src: "/awards/events/baic-expo-stage-2-2026.jpg",
    title: "BAIC Expo 2026 ceremony",
    event: "BAIC Expo 2026 · Guwahati",
    year: "2026",
    alt: "Ar. Abhijit Das with hosts on stage at BAIC Expo 2026",
  },
  {
    src: "/awards/events/baic-expo-stage-3-2026.jpg",
    title: "BAIC Expo 2026 honouring",
    event: "BAIC Expo 2026 · Guwahati",
    year: "2026",
    alt: "Ar. Abhijit Das on stage with presenters at BAIC Expo 2026",
  },
];

/** The "On screen" videos are shared with the home page. */
export const videos = onScreenVideos;

export const mediaPage = {
  meta: {
    title: "Media & Awards | The ABIS Architects",
    description:
      "The ABIS Architects won the Architecture & Interior Design Excellence Award 2026 and was featured on the BAIC Design Wall 2026 and Design Legends Roll of Honour.",
  },
  eyebrow: "Media & recognition",
  titleLead: "Recognised for",
  titleAccent: "what we build.",
  lead: "Awards, events and stories from our journey, designing and building across Silchar, the Northeast and Bengaluru.",
  awardsTitle: "Awards",
  momentsTitle: "Ceremonies & events",
  follow: "Follow our projects as they happen",
};
