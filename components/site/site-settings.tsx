"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Site } from "@/sanity/lib/queries";

const SiteSettingsContext = createContext<Site | null>(null);

/**
 * Hands the Sanity site settings to client components (spec 0001). `app/(site)/layout.tsx` fills it
 * from `getSite()`, so the header and forms show the same values as the server pages (AC-2).
 */
export function SiteSettingsProvider({ site, children }: { site: Site; children: ReactNode }) {
  return <SiteSettingsContext value={site}>{children}</SiteSettingsContext>;
}

/** The site settings in a client component. Only works inside the site layout. */
export function useSite(): Site {
  const site = useContext(SiteSettingsContext);
  if (!site) throw new Error("useSite() needs <SiteSettingsProvider> (app/(site)/layout.tsx).");
  return site;
}
