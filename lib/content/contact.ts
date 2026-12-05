import { formatAddress } from "@/lib/content/legal";
import type { Site } from "@/sanity/lib/queries";

/** The /contact form copy (no settings), shared with the client form. */
export const contactForm = {
  title: "Send us a message",
  name: "Your name",
  phone: "Phone number",
  email: "Email (optional)",
  location: "City or plot location (optional)",
  locationPlaceholder: "e.g. Silchar",
  interest: "I'm interested in",
  interests: ["Design + Construction", "Design only", "Construction only", "Interiors", "Commercial project", "Something else"],
  message: "Message",
  messagePlaceholder: "Tell us a little about your plot or project.",
  consent: "You can contact me by phone or WhatsApp.",
  submit: "Send message",
  thanks: (name: string) => `Thanks, ${name}! We'll get back to you soon.`,
  thanksSub: "Your message is ready in WhatsApp. Just press send if you haven't already.",
  errors: {
    name: "Please enter your name.",
    phone: "Please enter a 10-digit mobile number starting with 6, 7, 8 or 9.",
    email: "Please check the email address, or leave it empty.",
    message: "Please write a short message.",
    consent: "Please tick this box so we can contact you.",
  },
};

/** /contact copy (prompts/015). Contact details come from the Sanity settings only. */
export const getContactContent = (
  site: Pick<Site, "address" | "phoneDisplay" | "hoursDisplay" | "responseTime" | "googleRating" | "googleReviewCount">,
) => ({
  meta: {
    title: "Contact Us | The ABIS Architects, Silchar",
    description: `Visit, call or message The ABIS Architects. Office: ${formatAddress(site.address)}. Phone ${site.phoneDisplay}. ${site.hoursDisplay}.`,
  },
  eyebrow: "Contact us",
  titleLead: "Let's talk about",
  titleAccent: "your project.",
  // TODO(content): confirm the reply time with ABIS.
  lead: `Visit our office, call us, or send a message. We usually reply ${site.responseTime}.`,

  cards: {
    call: { title: "Call us" },
    whatsapp: { title: "WhatsApp", value: "Chat with us" },
    email: { title: "Email" },
    visit: { title: "Visit us", value: "Sonai Road, Opp. Kia Showroom, Silchar" },
  },

  office: {
    title: "Head Office",
    address: formatAddress(site.address),
    hours: ["Monday to Saturday, 10:00 AM to 7:00 PM", "Sunday: Closed"],
    areasLabel: "We work across:",
    areas: ["Silchar", "Northeast", "Bengaluru"],
    mapTitle: "Map showing The ABIS Architects office in Silchar",
    directions: "Get directions",
  },

  form: contactForm,

  trust: {
    coa: "Registered with the Council of Architecture",
    alumni: "NIT Trichy & IIT Bombay alumni",
    rating: `${site.googleRating} on Google (${site.googleReviewCount} reviews)`,
    guarantee: "100% satisfaction guarantee",
  },
  follow: "Follow us",

  faqTitle: "Common questions",
  faqHelp: "Can't find your answer? Message us on WhatsApp.",
  faqHelpButton: "Message us",
  faqs: [
    {
      q: "Can I visit your office without an appointment?",
      // TODO(content): confirm with ABIS.
      a: "Yes, during office hours. Calling ahead helps us make sure the right person is available.",
    },
    { q: "Do you work outside Silchar?", a: "Yes. We work across the Northeast and in Bengaluru." },
    {
      q: "Do you offer online consultations?",
      a: "Yes. We can talk over a phone or video call if you can't visit in person.",
    },
  ],
});
