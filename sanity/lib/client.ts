import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

/**
 * Read client for the site. Published content only, so drafts never reach a visitor (AC-12).
 * No token: the dataset is public. `useCdn: false` because Next's `'use cache'` is the cache layer,
 * and the webhook needs a refresh to read fresh content straight away.
 */
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  perspective: "published",
});
