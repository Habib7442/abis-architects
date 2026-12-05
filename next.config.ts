import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Two root layouts ((site) and (studio)), so unmatched URLs use app/global-not-found.tsx.
    globalNotFound: true,
  },
  cacheComponents: true,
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
