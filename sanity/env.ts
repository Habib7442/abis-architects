/**
 * Sanity connection settings (spec 0001). Only the project ID and dataset are public (AC-12).
 * A missing value throws with its name, so `next build` fails loudly instead of building empty pages (AC-11).
 */
function required(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Add it to .env.local (and to Vercel for deploys).`);
  }
  return value;
}

// Written out in full (not process.env[name]) so Next can inline the NEXT_PUBLIC_ values in client code.
export const projectId = required(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, "NEXT_PUBLIC_SANITY_PROJECT_ID");
export const dataset = required(process.env.NEXT_PUBLIC_SANITY_DATASET, "NEXT_PUBLIC_SANITY_DATASET");

/** Pinned API version (spec 0001, Configuration required). */
export const apiVersion = "2026-02-01";
