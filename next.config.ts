import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Two root layouts ((site) and (studio)), so unmatched URLs use app/global-not-found.tsx.
    globalNotFound: true,
  },
  cacheComponents: true,
  // Sanity image CDN (spec 0001): for the lightbox and any plain image URL. SanityImage uses its own
  // loader; the images that stay in /public keep the default optimizer, so there's no global loaderFile.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }],
  },
  // The projects gallery moved to /construction (4 Dec 2026). Project pages stay at /projects/[slug].
  async redirects() {
    return [{ source: "/projects", destination: "/construction", permanent: true }];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
