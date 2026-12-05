import type { Metadata, Viewport } from "next";
import "../globals.css";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { LocalBusinessJsonLd } from "@/components/site/local-business-jsonld";
import { SiteCta } from "@/components/site/site-cta";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { ThemeSync } from "@/components/site/theme-toggle";
import { InlineScript } from "@/components/site/inline-script";
import { site, siteUrl } from "@/lib/site";
import { themeInitScript } from "@/lib/theme-script";
import { fontVariables } from "@/lib/fonts";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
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
    description: "Architects and builders in Silchar. Design, construction and interiors by one team, since 2014.",
    images: [site.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "The ABIS Architects: Where Vision Becomes Reality",
    description: "Architects and builders in Silchar. Design, construction and interiors by one team, since 2014.",
    images: [site.ogImage],
  },
};

export const viewport: Viewport = {
  // Dark by default (the site opens in dark mode whatever the device setting).
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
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
        <ThemeSync />
        <ScrollProgress />
        <SiteHeader />
        {children}
        <SiteCta />
        <SiteFooter />
        <LocalBusinessJsonLd />
      </body>
    </html>
  );
}
