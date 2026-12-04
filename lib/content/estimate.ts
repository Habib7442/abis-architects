import { site } from "@/lib/site";

/**
 * /estimate copy (prompts/014). Interim enquiry form: no price calculation until ABIS supplies
 * rates; answers go to the office WhatsApp.
 */
export const estimate = {
  meta: {
    title: "Get a free estimate | The ABIS Architects",
    description:
      "Tell us about your plot and your plans in five quick steps. Our team in Silchar will get back to you with a rough cost and the next steps.",
  },
  chip: "Free estimate",
  titleLead: "Tell us about",
  titleAccent: "your project.",
  lead: "Answer a few quick questions. Our team will get back to you with a rough cost and the next steps.",
  trustPoints: [
    "Registered architects (NIT Trichy & IIT Bombay)",
    "Design, construction and interiors by one team",
    "No charge, no obligation",
  ],
  talk: "Prefer to talk?",

  steps: {
    need: {
      title: "What do you need?",
      options: ["Design + Construction", "Design only", "Construction only", "Interiors", "Not sure yet"],
    },
    type: {
      title: "What are you building?",
      options: ["House / Villa", "Apartment building", "Commercial / Hotel", "Religious / Institutional", "Interiors only"],
    },
    plot: {
      title: "Tell us about your plot.",
      location: { label: "City or location", placeholder: "e.g. Silchar" },
      size: { label: "Plot size (optional)", placeholder: "e.g. 2400" },
      units: ["sq.ft", "katha", "bigha"],
      floors: { label: "Number of floors (optional)", options: ["G", "G+1", "G+2", "G+3", "G+4+"] },
    },
    start: {
      title: "When do you want to start?",
      options: ["Within 3 months", "3 to 6 months", "6 to 12 months", "Just exploring"],
    },
    details: {
      title: "Your details",
      name: { label: "Your name" },
      phone: { label: "Phone number" },
      message: { label: "Anything else? (optional)", placeholder: "Plot facing, budget, number of rooms…" },
      consent: "You can contact me by phone or WhatsApp.",
    },
  },

  errors: {
    choose: "Please choose one option.",
    location: "Please enter your city or location.",
    size: "Please enter a valid plot size, or leave it empty.",
    name: "Please enter your name.",
    phone: "Please enter a 10-digit mobile number starting with 6, 7, 8 or 9.",
    consent: "Please tick this box so we can contact you.",
  },

  submit: "Send on WhatsApp",
  // TODO(content): confirm the response time with ABIS.
  thanks: (name: string) => `Thanks, ${name}! We'll get back to you within one working day.`,
  thanksSub: "Your answers are ready in WhatsApp. Just press send if you haven't already.",
  whatsappTo: site.whatsappHref,
};
