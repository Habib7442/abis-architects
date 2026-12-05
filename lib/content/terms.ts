/**
 * /terms copy, as supplied by the user (4 Dec 2026). NAP comes from the Sanity settings only.
 * TODO(content): have a lawyer review before relying on it.
 */
import { formatAddress, type LegalSection } from "@/lib/content/legal";
import type { Site } from "@/sanity/lib/queries";

export const getTermsContent = (site: Pick<Site, "address">) => ({
  meta: {
    title: "Terms of Use | The ABIS Architects",
    description:
      "The terms for using the website of The ABIS Architects and The ABIS Construction: estimates, our designs and content, liability and governing law.",
  },
  eyebrow: "Legal",
  title: "Terms of Use",
  updated: "Last updated: 4 December 2026",
  tocLabel: "On this page",
  jumpLabel: "Jump to section",
  sections: [
    {
      id: "about-these-terms",
      title: "About these terms",
      blocks: [
        `This website is run by The ABIS Architects and The ABIS Construction ("ABIS", "we", "us"), ${formatAddress(site.address)}, India. By using this website, you agree to these terms. If you don't agree, please don't use the website.`,
      ],
    },
    {
      id: "what-this-website-is-for",
      title: "What this website is for",
      blocks: [
        "This website gives general information about our architecture, design, construction and interior services, and lets you contact us or ask for an estimate. It is not a contract or a formal offer.",
      ],
    },
    {
      id: "estimates",
      title: "Estimates and information",
      blocks: [
        "Any cost, timeline or other information on this website, or given in a first reply to your enquiry, is approximate and for guidance only. Actual prices, timelines and scope depend on your site, design, materials and other factors. A project is confirmed only when you and ABIS sign a separate written agreement, and that agreement's terms will apply to the project.",
      ],
    },
    {
      id: "our-content",
      title: "Our designs and content",
      blocks: [
        "All designs, 3D views, drawings, photos, videos, text, logos and other content on this website belong to ABIS (or are used with permission) and are protected by copyright and other laws. You may view and share links to our pages for personal use. You may not copy, download for reuse, change, sell or use our designs, images or content for any other purpose without our written permission.",
      ],
    },
    {
      id: "projects",
      title: "Projects shown on this website",
      blocks: [
        "The projects on this website are real ABIS projects, either completed or under construction. Some images are 3D designs, and the finished building may differ slightly due to site conditions, material availability or client changes.",
      ],
    },
    {
      id: "your-use",
      title: "Your use of the website",
      blocks: [
        "Please don't:",
        {
          list: [
            "send false or misleading information through our forms",
            "try to damage, hack or interrupt the website",
            "use the website for anything illegal",
          ],
        },
        "We may block access if these terms are broken.",
      ],
    },
    {
      id: "awards",
      title: "Awards and recognition",
      blocks: [
        "Awards and recognitions mentioned on this website are shown as received from the organisers named. They are not an endorsement by those organisers of any specific project.",
      ],
    },
    {
      id: "other-websites",
      title: "Links to other websites",
      blocks: [
        "Our website links to other websites such as Instagram, Facebook, YouTube, WhatsApp and Google Maps. We don't control those sites and aren't responsible for their content or how they work.",
      ],
    },
    {
      id: "liability",
      title: "Limitation of liability",
      blocks: [
        "We try to keep this website accurate and up to date, but we don't guarantee that all information is complete, current or free of errors, or that the website will always be available. To the extent allowed by law, ABIS is not responsible for any loss arising from use of this website or reliance on its general information. This does not affect anything agreed in a signed project agreement.",
      ],
    },
    {
      id: "privacy",
      title: "Privacy",
      blocks: [
        {
          link: {
            before: "How we handle your personal information is explained in our ",
            label: "Privacy Policy",
            href: "/privacy",
            after: ".",
          },
        },
      ],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      blocks: ["We may update these terms from time to time. The latest version will always be on this page."],
    },
    {
      id: "governing-law",
      title: "Governing law",
      blocks: ["These terms are governed by the laws of India. Any disputes will be subject to the courts of Silchar, Assam."],
    },
    {
      id: "contact",
      title: "Contact us",
      blocks: [{ contact: true }],
    },
  ] as LegalSection[],
});
