/**
 * /privacy copy, as supplied by the user (4 Dec 2026), plus the DPDP Act 2023 notice points the user
 * approved: Board complaint, 30-day response, nomination, processing outside India, breach notice,
 * named contact. Not legal advice: TODO(content) have a lawyer review. NAP comes from lib/site.ts only.
 * Blocks: a string is a paragraph, { list } is a bullet list, { contact: true } is the contact block.
 */
import { site } from "@/lib/site";

export type LegalBlock = string | { list: string[] } | { contact: true };
export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };

const a = site.address;
export const fullAddress = `${a.street}, ${a.city}, ${a.region} ${a.postalCode}`;

export const privacy = {
  meta: {
    title: "Privacy Policy | The ABIS Architects",
    description:
      "How The ABIS Architects and The ABIS Construction collect, use and protect the information you share through this website.",
  },
  eyebrow: "Legal",
  title: "Privacy Policy",
  updated: "Last updated: 4 December 2026",
  tocLabel: "On this page",
  jumpLabel: "Jump to section",
  sections: [
    {
      id: "who-we-are",
      title: "Who we are",
      blocks: [
        `The ABIS Architects and The ABIS Construction ("ABIS", "we", "us") are an architecture, design and construction firm based at ${fullAddress}, India. This policy explains what information we collect through this website, why we collect it, and how we look after it.`,
      ],
    },
    {
      id: "information-we-collect",
      title: "Information we collect",
      blocks: [
        'When you fill in a form on our website (such as "Get free estimate" or "Contact us"), we collect what you choose to share with us:',
        {
          list: [
            "your name",
            "your phone number",
            "your email address (if you give it)",
            "your city or plot location",
            "details about your project, such as plot size, number of floors, the service you need and your timeline",
            "any message you write to us",
          ],
        },
        "We also collect basic, non-personal information automatically, such as the pages you visit, your device and browser type, and how you arrived at our site. This helps us understand how the website is used.",
      ],
    },
    {
      id: "how-we-use-it",
      title: "How we use your information",
      blocks: [
        "We use your information only to:",
        {
          list: [
            "reply to your enquiry and give you an estimate",
            "contact you by phone, WhatsApp or email about your project",
            "arrange site visits and meetings",
            "improve our website and services",
          ],
        },
        "We do not sell or rent your personal information to anyone.",
      ],
    },
    {
      id: "whatsapp",
      title: "WhatsApp",
      blocks: [
        "Some forms on this website open WhatsApp with your details already filled in. When you send that message, it is handled by WhatsApp (Meta) under their own privacy policy. We use the messages you send us only to respond to your enquiry.",
      ],
    },
    {
      id: "your-consent",
      title: "Your consent",
      blocks: [
        "By submitting a form and ticking the consent box, you agree that we may contact you about your enquiry by phone, WhatsApp or email. You can withdraw this consent at any time by contacting us (see section {rights}). After that, we will stop contacting you, except where we must keep records by law.",
      ],
    },
    {
      id: "sharing",
      title: "Who we share it with",
      blocks: [
        "We share your information only when needed:",
        {
          list: [
            "with members of our own team who handle your project",
            "with trusted service providers who help us run this website (for example, website hosting and analytics), who may only use it to provide their service to us",
            "when required by law or by a government authority",
          ],
        },
      ],
    },
    {
      id: "storage",
      title: "Where your information is stored",
      blocks: [
        "Our website is run on service providers (such as hosting and analytics) whose servers may be outside India. If your information is processed outside India, this is done only as allowed under Indian law, and we expect those providers to protect it as we do.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies and analytics",
      blocks: [
        "Our website may use cookies and analytics tools (such as Google Analytics) to understand how visitors use the site. These do not tell us who you are. You can block or delete cookies in your browser settings; the website will still work.",
      ],
    },
    {
      id: "retention",
      title: "How long we keep your information",
      blocks: [
        "We keep your enquiry details for as long as needed to respond to you and, if you become our client, for the duration of your project and any period required by law. After that, we delete or anonymise it.",
      ],
    },
    {
      id: "security",
      title: "How we protect your information",
      blocks: [
        "We take reasonable steps to keep your information safe, including secure (HTTPS) connections and limited access within our team. No online system is completely secure, but we work to protect your data.",
        "If a data breach affects your personal information, we will tell you and the Data Protection Board of India as the law requires.",
      ],
    },
    {
      id: "your-rights",
      title: "Your rights",
      blocks: [
        "Under the Digital Personal Data Protection Act, 2023, you can ask us to:",
        {
          list: [
            "tell you what personal information we hold about you",
            "correct or update it",
            "delete it",
            "stop contacting you",
            "let you nominate another person to use these rights for you if you die or become unable to do so",
          ],
        },
        "To make a request, or if you have any concern or complaint about your data, contact us:",
        { contact: true },
        "We will respond within 30 days.",
        "If you are not satisfied with our response, you have the right to complain to the Data Protection Board of India.",
      ],
    },
    {
      id: "children",
      title: "Children",
      blocks: ["Our services are meant for adults. We do not knowingly collect information from anyone under 18."],
    },
    {
      id: "other-websites",
      title: "Links to other websites",
      blocks: [
        "Our website links to other sites such as Instagram, Facebook, YouTube, WhatsApp and Google Maps. We are not responsible for how those sites handle your information; please read their privacy policies.",
      ],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      blocks: [
        "We may update this policy from time to time. The latest version will always be on this page, with the date it was last updated.",
      ],
    },
  ] as LegalSection[],
};

// "See section N" follows the position of "Your rights", so it stays right if sections move.
const rightsNo = String(privacy.sections.findIndex((x) => x.id === "your-rights") + 1);
privacy.sections = privacy.sections.map((sec) => ({
  ...sec,
  blocks: sec.blocks.map((b) => (typeof b === "string" ? b.replace("{rights}", rightsNo) : b)),
}));

/** Named contact for privacy requests (DPDP Act notice): one of the founders. */
export const privacyContact = { name: site.founder.name, role: site.founder.role };
