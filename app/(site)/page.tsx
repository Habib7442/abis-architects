import type { Metadata } from "next";
import { DesignVsReality } from "@/components/home/design-vs-reality";
import { FounderStats } from "@/components/home/founder-stats";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { ProjectsShowcase } from "@/components/home/projects-showcase";
import { ThumbnailMarquee } from "@/components/home/thumbnail-marquee";
import { WhatWeBuild } from "@/components/home/what-we-build";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main className="home-flow">
      <Hero />
      <ThumbnailMarquee />
      <ProjectsShowcase />
      <FounderStats />
      <WhatWeBuild />
      <HowItWorks />
      <DesignVsReality />
    </main>
  );
}
