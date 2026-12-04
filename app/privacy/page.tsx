import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { privacy as c } from "@/lib/content/privacy";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: c.meta.title,
  description: c.meta.description,
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: { title: c.meta.title, description: c.meta.description, url: "/privacy", images: [site.ogImage] },
};

/** /privacy: Privacy Policy (layout in components/legal/legal-page.tsx). */
export default function PrivacyPage() {
  return <LegalPage doc={c} id="privacy-title" />;
}
