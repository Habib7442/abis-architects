/**
 * Checks the slice 2 migration (spec 0001 task 11). Read only.
 * - Every image file in public/projects, public/validation, public/interiors and og-image.jpg is
 *   in Sanity (matched by SHA1, the fingerprint Sanity stores for each upload).
 * - The Projects and Design gallery photos come back in today's order when sorted by orderRank.
 * Run: npx sanity exec scripts/sanity/check-uploads.ts --with-user-token
 */
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { getCliClient } from "sanity/cli";
import { designImages } from "../../lib/content/design";
import { allImages, galleryImages } from "../../lib/projects";
import { apiVersion } from "../../sanity/env";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const FOLDERS = ["projects", "validation", "interiors"];
const EXTRA = ["og-image.jpg"];

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (/\.(webp|jpe?g|png|avif)$/i.test(e.name)) out.push(full);
  }
  return out;
}

async function main() {
  const client = getCliClient({ apiVersion });
  const hashes = new Set(await client.fetch<string[]>(`*[_type == "sanity.imageAsset"].sha1hash`));
  const files = [
    ...(await Promise.all(FOLDERS.map((f) => walk(path.join(PUBLIC_DIR, f))))).flat(),
    ...EXTRA.map((f) => path.join(PUBLIC_DIR, f)),
  ];
  const byHash = new Map<string, string[]>();
  const missing: string[] = [];
  for (const file of files) {
    const sha1 = createHash("sha1").update(await readFile(file)).digest("hex");
    byHash.set(sha1, [...(byHash.get(sha1) ?? []), path.relative(PUBLIC_DIR, file)]);
    if (!hashes.has(sha1)) missing.push(path.relative(PUBLIC_DIR, file));
  }
  const sameBytes = [...byHash.values()].filter((list) => list.length > 1);
  console.log(`Local files: ${files.length} (${byHash.size} distinct). Sanity image assets: ${hashes.size}.`);
  console.log(`Files with identical bytes (stored once in Sanity): ${sameBytes.length ? sameBytes.map((l) => l.join(" = ")).join("; ") : "none"}`);
  console.log(missing.length ? `MISSING from Sanity (${missing.length}):\n  ${missing.join("\n  ")}` : "Every local file is in Sanity.");

  // Gallery order: Sanity's orderRank order must equal today's order for each gallery (AC-6 data).
  const ranked = await client.fetch<{ legacyId: string; showOn: string[] }[]>(
    `*[_type == "photo" && count(showOn) > 0 && !(_id in path("drafts.**"))] | order(orderRank asc){ legacyId, showOn }`,
  );
  const sameOrder = (name: string, showOn: string, expected: string[]) => {
    const actual = ranked.filter((p) => p.showOn.includes(showOn)).map((p) => p.legacyId);
    const ok = actual.length === expected.length && actual.every((id, i) => id === expected[i]);
    console.log(`${name}: ${actual.length} photos, ${ok ? "same order as today" : "ORDER DIFFERS from today"}`);
    return ok;
  };
  const okProjects = sameOrder("Projects gallery", "projects", galleryImages.map((i) => i.id));
  // /design interleaves by tag in code; the stored order is the file order before that step.
  const designIds = new Set(designImages.map((i) => i.id));
  const okDesign = sameOrder("Design gallery", "design", allImages.filter((i) => designIds.has(i.id)).map((i) => i.id));

  if (missing.length || !okProjects || !okDesign) process.exit(1);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
