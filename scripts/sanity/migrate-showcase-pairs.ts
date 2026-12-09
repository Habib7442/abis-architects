/**
 * Migrates `showcaseCard` (9 cards from lib/content/projects.ts) and `designRealityPair` (2 pairs
 * from lib/content/home.ts) into Sanity (spec 0001 task 13).
 *
 * Idempotent: uses deterministic document IDs (`showcase-<slug>` and `pair-<slug>`), `createIfNotExists`,
 * and `setIfMissing({ orderRank })` so Studio drag order is preserved on re-runs.
 * Never touches `interiorsPage` or `photo` documents.
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { LexoRank } from "lexorank";
import { getCliClient } from "sanity/cli";
import { getHomeContent } from "../../lib/content/home";
import { projects as showcaseFixtures } from "../../lib/content/projects";
import { site } from "../../lib/site";
import { apiVersion } from "../../sanity/env";

const DRY = process.argv.includes("--dry");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const client = getCliClient({ apiVersion });

/** Legacy photo ID for each showcase card slug (from comments in lib/content/projects.ts). */
const SHOWCASE_PHOTO_IDS: Record<string, string> = {
  "luxury-residence": "06-027",
  "contemporary-tropical-home": "10-045",
  "classical-luxury-villa": "09-040",
  "the-grand-villa": "26-104",
  "mothers-nest-hotel": "12-052",
  "mixed-use-building": "12-050",
  "masjid-e-bilal": "19-087",
  temple: "14-063",
  "living-room-interior": "17-079",
};

const PAIR_SLUGS: Record<string, { slug: string; watermark?: "none" | "tl" | "tr" | "bl" | "br" }> = {
  "The Grand Villa": { slug: "the-grand-villa", watermark: "none" },
  "SP Office Main Gate": { slug: "sp-office-main-gate", watermark: "none" },
};

async function uploadPublicImage(src: string) {
  const filePath = path.join(PUBLIC_DIR, src.replace(/^\//, ""));
  const buf = await readFile(filePath);
  const sha1 = createHash("sha1").update(buf).digest("hex");
  const existing = await client.fetch<{ _id: string } | null>(
    `*[_type == "sanity.imageAsset" && sha1hash == $sha1][0]{ _id }`,
    { sha1 },
  );
  if (existing) return { _type: "image" as const, asset: { _type: "reference" as const, _ref: existing._id } };
  if (DRY) return { _type: "image" as const, asset: { _type: "reference" as const, _ref: `dry:${src}` } };
  const asset = await client.assets.upload("image", buf, { filename: path.basename(filePath) });
  return { _type: "image" as const, asset: { _type: "reference" as const, _ref: asset._id } };
}

async function migrateShowcase() {
  const legacyIds = Object.values(SHOWCASE_PHOTO_IDS);
  const photos = await client.fetch<{ _id: string; legacyId: string }[]>(
    `*[_type == "photo" && legacyId in $ids]{ _id, legacyId }`,
    { ids: legacyIds },
  );
  const photoIdByLegacy = new Map(photos.map((p) => [p.legacyId, p._id]));

  let rank = LexoRank.min();
  const tx = client.transaction();

  for (const item of showcaseFixtures) {
    const legacyId = SHOWCASE_PHOTO_IDS[item.slug];
    const photoRef = legacyId ? photoIdByLegacy.get(legacyId) : undefined;
    if (!photoRef) {
      throw new Error(`Missing Sanity photo for showcase "${item.slug}" (legacyId=${legacyId})`);
    }
    rank = rank.genNext().genNext();
    const docId = `showcase-${item.slug}`;
    const fields = {
      name: item.name,
      slug: { _type: "slug", current: item.slug },
      category: item.category,
      ...(item.location ? { location: item.location } : {}),
      ...(item.status ? { status: item.status } : {}),
      photo: { _type: "reference", _ref: photoRef },
      ...(item.image.crop?.position ? { cropPosition: item.image.crop.position } : {}),
      ...(item.image.crop?.origin ? { cropOrigin: item.image.crop.origin } : {}),
    };

    if (DRY) {
      console.log(`  showcase: ${docId} -> photo ${legacyId} (${photoRef})`);
    } else {
      tx.createIfNotExists({ _id: docId, _type: "showcaseCard" });
      tx.patch(docId, (p) => p.set(fields).setIfMissing({ orderRank: rank.toString() }));
    }
  }

  if (!DRY) await tx.commit();
  console.log(`Showcase cards: ${showcaseFixtures.length} synced.`);
}

async function migratePairs() {
  const pairs = getHomeContent(site).designVsReality.pairs;
  let rank = LexoRank.min();
  const tx = client.transaction();

  for (const pair of pairs) {
    const meta = PAIR_SLUGS[pair.name];
    if (!meta) throw new Error(`Missing slug mapping for pair "${pair.name}"`);
    rank = rank.genNext().genNext();
    const docId = `pair-${meta.slug}`;

    const fields = {
      name: pair.name,
      location: pair.location,
      render: {
        image: await uploadPublicImage(pair.design.src),
        alt: pair.design.alt,
        watermark: meta.watermark ?? "none",
      },
      built: {
        image: await uploadPublicImage(pair.built.src),
        alt: pair.built.alt,
      },
      builtLabel: pair.built.label,
      showOnHome: true,
    };

    if (DRY) {
      console.log(`  pair: ${docId} (${pair.name})`);
    } else {
      tx.createIfNotExists({ _id: docId, _type: "designRealityPair" });
      tx.patch(docId, (p) => p.set(fields).setIfMissing({ orderRank: rank.toString() }));
    }
  }

  if (!DRY) await tx.commit();
  console.log(`Design vs Reality pairs: ${pairs.length} synced.`);
}

async function main() {
  const { projectId, dataset } = client.config();
  console.log(`${DRY ? "DRY RUN" : "Migrating"} showcaseCard & designRealityPair into ${projectId}/${dataset}`);
  await migrateShowcase();
  await migratePairs();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
