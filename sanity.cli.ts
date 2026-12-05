import { loadEnvConfig } from "@next/env";
import { defineCliConfig } from "sanity/cli";

// Load .env.local the same way Next does, so `sanity exec` and `sanity schema validate` see the
// same public values the site uses.
loadEnvConfig(process.cwd());

export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  },
});
