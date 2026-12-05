import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { getPrivacyContent } from "@/lib/content/privacy";
import { getSite } from "@/sanity/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const c = getPrivacyContent(site);
  return {
  title: c.meta.title,
  description: c.meta.description,
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: { title: c.meta.title, description: c.meta.description, url: "/privacy", images: [site.ogImage] },
  };
}

/** /privacy: Privacy Policy (layout in components/legal/legal-page.tsx). */
export default async function PrivacyPage() {
  const c = getPrivacyContent(await getSite());
  return <LegalPage doc={c} id="privacy-title" />;
}
