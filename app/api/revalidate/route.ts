import type { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { parseBody } from "next-sanity/webhook";

/**
 * Sanity webhook target (spec 0001, AC-2 and AC-3). Sanity signs each call with
 * SANITY_REVALIDATE_SECRET; a valid signature refreshes the one `sanity` cache tag that every
 * Sanity read uses. This route only refreshes the cache; it never writes anything.
 *
 * The webhook itself is set up in Sanity (sanity.io/manage → API → Webhooks), filtered to
 * _type in ["siteSettings","interiorsPage","photo","project","showcaseCard","designRealityPair"],
 * on create, update and delete (an unpublish counts as a delete).
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    console.error("[revalidate] SANITY_REVALIDATE_SECRET is not set");
    return Response.json({ message: "Revalidation is not configured" }, { status: 500 });
  }

  let isValidSignature: boolean | null;
  try {
    // Valid calls wait ~3s inside parseBody so Sanity's API serves the new content before the refresh.
    ({ isValidSignature } = await parseBody(request, secret));
  } catch {
    // A body that isn't JSON. Sanity always sends JSON, so this caller is untrusted: refuse it (AC-3).
    return Response.json({ message: "Invalid request" }, { status: 401 });
  }

  // null means the signature header was missing; false means it didn't match. Both refresh nothing.
  if (isValidSignature !== true) {
    return Response.json({ message: "Invalid signature" }, { status: 401 });
  }

  // expire: 0, not 'max': the next visit after a publish gets fresh content instead of one more
  // stale view, so an edit shows on the very next page load (AC-2: live within 60 seconds).
  revalidateTag("sanity", { expire: 0 });
  return Response.json({ revalidated: true });
}
