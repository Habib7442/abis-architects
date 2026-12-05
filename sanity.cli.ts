import { defineCliConfig } from "sanity/cli";

// The CLI reads these from .env.local; the values are the same public ones the site uses.
export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  },
});
