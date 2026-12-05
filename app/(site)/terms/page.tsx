import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { getTermsContent } from "@/lib/content/terms";
import { getSite } from "@/sanity/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const c = getTermsContent(site);
  return {
  title: c.meta.title,
  description: c.meta.description,
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
  openGraph: { title: c.meta.title, description: c.meta.description, url: "/terms", images: [site.ogImage] },
  };
}

/** /terms: Terms of Use (layout in components/legal/legal-page.tsx). */
export default async function TermsPage() {
  const c = getTermsContent(await getSite());
  return <LegalPage doc={c} id="terms-title" />;
}
