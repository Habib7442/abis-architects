import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { terms as c } from "@/lib/content/terms";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: c.meta.title,
  description: c.meta.description,
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
  openGraph: { title: c.meta.title, description: c.meta.description, url: "/terms", images: [site.ogImage] },
};

/** /terms: Terms of Use (layout in components/legal/legal-page.tsx). */
export default function TermsPage() {
  return <LegalPage doc={c} id="terms-title" />;
}
