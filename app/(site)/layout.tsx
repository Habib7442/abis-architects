import type { Metadata, Viewport } from "next";
import "../globals.css";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { LocalBusinessJsonLd } from "@/components/site/local-business-jsonld";
import { SiteCta } from "@/components/site/site-cta";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { ThemeSync } from "@/components/site/theme-toggle";
import { InlineScript } from "@/components/site/inline-script";
import { SiteSettingsProvider } from "@/components/site/site-settings";
import { siteUrl } from "@/lib/site";
import { getSite } from "@/sanity/lib/queries";
import { themeInitScript } from "@/lib/theme-script";
import { fontVariables } from "@/lib/fonts";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    metadataBase: new URL(siteUrl),
    // Brief had an em dash after "Architects"; a colon is used instead (no dashes in copy, AGENTS §8).
    title: "The ABIS Architects: Where Vision Becomes Reality | Architects & Builders in Silchar",
    description: "The ABIS Architects: Where Vision Becomes Reality | Architects & Builders in Silchar",
    // Shared preview image for every page that doesn't set its own (project pages use their cover).
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_IN",
      url: "/",
      title: "The ABIS Architects: Where Vision Becomes Reality",
      description: `Architects and builders in Silchar. Design, construction and interiors by one team, since ${site.foundedYear}.`,
      images: [site.ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: "The ABIS Architects: Where Vision Becomes Reality",
      description: `Architects and builders in Silchar. Design, construction and interiors by one team, since ${site.foundedYear}.`,
      images: [site.ogImage],
    },
    ...(process.env.GOOGLE_SITE_VERIFICATION
      ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
      : {}),
  };
}

export const viewport: Viewport = {
  // Dark by default (the site opens in dark mode whatever the device setting).
  themeColor: "#000000",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const site = await getSite();
  return (
    <html
      lang="en"
      className={cn("antialiased", fontVariables)}
      // The <head> script sets data-mode before React hydrates.
      suppressHydrationWarning
    >
      <head>
        {/* Sets <html data-mode> before first paint: saved choice, else dark (no flash). */}
        <InlineScript html={themeInitScript} />
      </head>
      {/* Browser extensions inject attributes on <body> before hydration; ignore those attribute diffs only. */}
      <body className="min-h-svh" suppressHydrationWarning>
        <SiteSettingsProvider site={site}>
          <ThemeSync />
          <ScrollProgress />
          <SiteHeader />
          {children}
          <SiteCta />
          <SiteFooter />
          <LocalBusinessJsonLd />
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
