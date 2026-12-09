/**
 * Migrates the 4 flagship `project` documents from lib/projects.ts into Sanity (spec 0001 task 14).
 *
 * Idempotent: uses deterministic `_id: project-<slug>`, `createIfNotExists`, and
 * `setIfMissing({ orderRank })` so Studio drag order survives re-runs.
 */
import { LexoRank } from "lexorank";
import { getCliClient } from "sanity/cli";
import { flagships } from "../../lib/projects";
import { apiVersion } from "../../sanity/env";

const DRY = process.argv.includes("--dry");
const client = getCliClient({ apiVersion });

async function main() {
  const { projectId, dataset } = client.config();
  console.log(`${DRY ? "DRY RUN" : "Migrating"} flagship projects into ${projectId}/${dataset}`);

  const allIds = Array.from(
    new Set(
      flagships.flatMap((f) => [
        ...f.imageIds,
        ...(f.pair ? [f.pair.design, f.pair.built] : []),
      ]),
    ),
  );
  const photos = await client.fetch<{ _id: string; legacyId: string }[]>(
    `*[_type == "photo" && legacyId in $ids]{ _id, legacyId }`,
    { ids: allIds },
  );
  const idByLegacy = new Map(photos.map((p) => [p.legacyId, p._id]));

  const ref = (legacyId: string) => {
    const id = idByLegacy.get(legacyId);
    if (!id) throw new Error(`Missing Sanity photo for legacyId="${legacyId}"`);
    return { _type: "reference" as const, _ref: id };
  };

  let rank = LexoRank.min();
  const tx = client.transaction();

  for (const f of flagships) {
    rank = rank.genNext().genNext();
    const docId = `project-${f.slug}`;
    const fields = {
      name: f.name,
      slug: { _type: "slug", current: f.slug },
      category: f.category,
      location: f.location,
      ...(f.status ? { status: f.status } : {}),
      ...(f.services ? { services: f.services } : {}),
      description: f.description,
      photos: f.imageIds.map((legacyId) => ({ _key: `photo-${legacyId}`, ...ref(legacyId) })),
      estimateType: f.estimateType,
      ...(f.pair
        ? {
            pair: {
              design: ref(f.pair.design),
              built: ref(f.pair.built),
              builtLabel: f.pair.builtLabel,
            },
          }
        : {}),
    };

    if (DRY) {
      console.log(`  project: ${docId} (${f.imageIds.length} photos)`);
    } else {
      tx.createIfNotExists({ _id: docId, _type: "project" });
      tx.patch(docId, (p) => p.set(fields).setIfMissing({ orderRank: rank.toString() }));
    }
  }

  if (!DRY) await tx.commit();
  console.log(`Flagship projects: ${flagships.length} synced.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
