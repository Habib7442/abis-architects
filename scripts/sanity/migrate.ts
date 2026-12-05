/**
 * One off content migration into Sanity (spec 0001 slice 1 task 6 and slice 2 task 11, with spec
 * 0002 task 2).
 *
 * Copies, from the code that holds them today:
 * - the site settings (lib/site.ts), with the four page images (share image, interiors hero,
 *   design hero, CTA background) uploaded as images on the settings document;
 * - every curated photo in public/projects/raw (the Projects and Design galleries, the flagships)
 *   and every photo the Interiors page uses, as `photo` documents; gallery photos get an
 *   `orderRank` in today's file order;
 * - the Interiors page itself: the 5 Spaces cards and the gallery list, in today's order and rooms.
 *
 * Every other image file in public/projects and public/validation is uploaded as a plain image
 * (no document), so each file is in Sanity: the raw images the site skips (logo, collage, text
 * posts), the home showcase crops and the Design vs Reality pairs. Task 13 builds the showcase and
 * pair documents on these same uploads (Sanity stores identical bytes once).
 *
 * Run it (it signs in as you, so no write token is needed):
 *   npm run sanity:migrate -- --dry   (checks the data and prints the plan; writes nothing)
 *   npm run sanity:migrate            (uploads and writes)
 *
 * Safe to run twice (AC-10): photos are matched by `legacyId` and updated in place, singletons use
 * their fixed IDs, array items use fixed keys, and Sanity stores an identical image only once.
 * A second run does overwrite edits made in the Studio to these fields (except `orderRank`, which
 * is only set when missing, so the gallery drag order survives), so run it again only before
 * editors start.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { LexoRank } from "lexorank";
import { getCliClient } from "sanity/cli";
import { designImages, designHero } from "../../lib/content/design";
import { getInteriorsContent, interiorImage, interiorImages, interiorsHero } from "../../lib/content/interiors";
import { RENDER_FOLDERS, allImages, galleryImages, type ProjectImage } from "../../lib/projects";
import { rawImages } from "../../lib/project-images.generated";
import { site } from "../../lib/site";
import { apiVersion } from "../../sanity/env";
import { SINGLETONS } from "../../sanity/schemaTypes";
import { PHOTO_CATEGORIES, PHOTO_LOCATIONS } from "../../sanity/schemaTypes/options";

const DRY = process.argv.includes("--dry");
/** The Interiors copy built from the code settings (only the Spaces card list is read here). */
const interiors = getInteriorsContent(site);
const PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * The date the Google rating figures (4.8 from 161 reviews) were recorded in the site code, taken
 * from the PRD on 2026-11-21 (git 5e4db4f). TODO(content): check Google and update in the Studio.
 */
const RATING_RECORDED = "2026-11-21";

const client = getCliClient({ apiVersion });

type ImageValue = { _type: "image"; asset: { _type: "reference"; _ref: string } };

/* ------------------------------------------------------------------ Source data */

/**
 * Every photo document: the curated project photos in file order (public/projects/raw), then the
 * Interiors gallery and Spaces card photos not already listed (the `s` photos in public/interiors).
 */
function allPhotos(): ProjectImage[] {
  const byId = new Map<string, ProjectImage>();
  for (const img of allImages) byId.set(img.id, img);
  for (const img of interiorImages) if (!byId.has(img.id)) byId.set(img.id, img);
  for (const card of interiors.spaces.items) if (!byId.has(card.image)) byId.set(card.image, interiorImage(card.image));
  return [...byId.values()];
}

const projectsGalleryIds = new Set(galleryImages.map((i) => i.id));
const designGalleryIds = new Set(designImages.map((i) => i.id));

/**
 * `orderRank` per gallery photo, in today's file order (spec 0001 Value sourcing). One rank serves
 * both galleries: /construction shows them in this order, and /design keeps its round robin by tag
 * in code, ordered by this rank inside each tag (designImages is allImages filtered, same order).
 * Built like the orderable list plugin builds them (two `genNext` steps apart).
 */
function galleryRanks(photos: ProjectImage[]): Map<string, string> {
  const ranks = new Map<string, string>();
  let rank = LexoRank.min();
  for (const img of photos) {
    if (!projectsGalleryIds.has(img.id) && !designGalleryIds.has(img.id)) continue;
    rank = rank.genNext().genNext();
    ranks.set(img.id, rank.toString());
  }
  return ranks;
}

/** Image files in a /public folder (one level, no subfolders), as /public relative paths. */
async function imageFiles(folder: string): Promise<string[]> {
  const entries = await readdir(path.join(PUBLIC_DIR, folder), { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && /\.(webp|jpe?g|png|avif)$/i.test(e.name))
    .map((e) => `/${folder}/${e.name}`)
    .sort();
}

/**
 * Image files uploaded without a document, so every file in public/projects and public/validation
 * is in Sanity: the raw images the site skips, the home showcase crops, the Design vs Reality pairs.
 */
async function extraFiles(photos: ProjectImage[]): Promise<{ src: string; note: string }[]> {
  const photoIds = new Set(photos.map((p) => p.id));
  return [
    ...rawImages
      .filter((r) => !photoIds.has(r.id))
      .map((r) => ({ src: r.src, note: `Raw image ${r.id}, not shown on the site (logo, screenshot, collage or text post).` })),
    ...(await imageFiles("projects")).map((src) => ({ src, note: "Home projects showcase crop (spec 0001 task 13)." })),
    ...(await imageFiles("validation")).map((src) => ({ src, note: "Home Design vs Reality image (spec 0001 task 13)." })),
  ];
}

const isExtra = (img: ProjectImage) => img.id.startsWith("s");
const isRender = (img: ProjectImage) => !isExtra(img) && RENDER_FOLDERS.has(img.folder.slice(0, 2));

/** The photo fields from today's data (spec 0001 Data model, spec 0002 Show on rule). */
function photoFields(img: ProjectImage) {
  const render = isRender(img);
  const showOn = [
    ...(projectsGalleryIds.has(img.id) ? ["projects"] : []),
    ...(designGalleryIds.has(img.id) ? ["design"] : []),
  ];
  return {
    alt: img.alt,
    kind: render ? "render" : "site",
    category: img.category,
    ...(img.location ? { location: img.location } : {}),
    ...(img.status && !render ? { status: img.status } : {}),
    ...(render ? { watermark: img.watermark ?? "none" } : {}),
    showOn,
    legacyId: img.id,
  };
}

/** Checks the data against the schema rules before anything is written. Returns the problems found. */
function checkPhotos(photos: ProjectImage[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const img of photos) {
    if (seen.has(img.id)) problems.push(`${img.id}: listed twice`);
    seen.add(img.id);
    if (!img.alt || img.alt.length < 10 || img.alt.length > 200) problems.push(`${img.id}: alt text must be 10 to 200 characters`);
    if (!(PHOTO_CATEGORIES as readonly string[]).includes(img.category)) problems.push(`${img.id}: unknown category ${img.category}`);
    if (img.location && !(PHOTO_LOCATIONS as readonly string[]).includes(img.location)) problems.push(`${img.id}: unknown location ${img.location}`);
  }
  return problems;
}

/* ------------------------------------------------------------------ Sanity helpers */

const assetCache = new Map<string, string>();

/**
 * Uploads a file from /public (Sanity returns the existing asset when the bytes match). The
 * optional description shows in the Studio's image picker for files that have no document yet.
 */
async function upload(src: string, description?: string): Promise<ImageValue> {
  let id = assetCache.get(src);
  if (!id) {
    const file = path.join(PUBLIC_DIR, src);
    const bytes = await readFile(file);
    if (DRY) {
      id = `image-dry-run-${path.basename(src)}`;
    } else {
      const asset = await client.assets.upload("image", bytes, { filename: path.basename(src), description });
      id = asset._id;
    }
    assetCache.set(src, id);
  }
  return { _type: "image", asset: { _type: "reference", _ref: id } };
}

/** Published photo IDs by legacy ID. Stops when a legacy ID is on more than one photo. */
async function photoIdsByLegacyId(): Promise<Map<string, string>> {
  const rows = await client.fetch<{ _id: string; legacyId: string }[]>(
    `*[_type == "photo" && defined(legacyId) && !(_id in path("drafts.**"))]{ _id, legacyId }`,
  );
  const map = new Map<string, string>();
  const duplicates: string[] = [];
  for (const row of rows) {
    if (map.has(row.legacyId)) duplicates.push(row.legacyId);
    map.set(row.legacyId, row._id);
  }
  if (duplicates.length) throw new Error(`These legacy IDs are on more than one photo; fix them in the Studio first: ${duplicates.join(", ")}`);
  return map;
}

async function counts() {
  return client.fetch<{ photos: number; assets: number; settings: number; interiorsPage: number }>(`{
    "photos": count(*[_type == "photo" && !(_id in path("drafts.**"))]),
    "assets": count(*[_type == "sanity.imageAsset"]),
    "settings": count(*[_id == $settings]),
    "interiorsPage": count(*[_id == $interiorsPage])
  }`, { settings: SINGLETONS.siteSettings, interiorsPage: SINGLETONS.interiorsPage });
}

/* ------------------------------------------------------------------ Migration */

async function migratePhotos(photos: ProjectImage[]) {
  const existing = await photoIdsByLegacyId();
  const ranks = galleryRanks(photos);
  const tx = client.transaction();
  let created = 0;
  let updated = 0;
  for (const [i, img] of photos.entries()) {
    const fields = { ...photoFields(img), image: await upload(img.src) };
    const rank = ranks.get(img.id);
    const id = existing.get(img.id);
    if (id) {
      // setIfMissing: a rerun keeps the order editors dragged in the Studio.
      tx.patch(id, (p) => (rank ? p.set(fields).setIfMissing({ orderRank: rank }) : p.set(fields)));
      updated++;
    } else {
      tx.create({ _type: "photo", ...fields, ...(rank ? { orderRank: rank } : {}) });
      created++;
    }
    if (DRY) {
      console.log(`  ${id ? "update" : "create"} ${img.id}  ${fields.kind}  ${fields.category}  showOn=[${fields.showOn.join(",")}]  rank=${rank ?? "none"}`);
    } else if ((i + 1) % 20 === 0) {
      console.log(`  uploaded ${i + 1} of ${photos.length}`);
    }
  }
  if (!DRY) await tx.commit();
  console.log(`Photos: ${created} to create, ${updated} to update, ${ranks.size} in the gallery order.`);
}

/** Uploads the image files that get no document yet (see `extraFiles`). */
async function migrateExtraFiles(files: { src: string; note: string }[]) {
  for (const { src, note } of files) {
    await upload(src, note);
    if (DRY) console.log(`  upload ${src}`);
  }
  console.log(`Other images: ${files.length} uploaded without a document.`);
}

/** A page image with its alt text, as stored on the settings document. */
async function pageImage(src: string, alt: string) {
  return { image: await upload(src), alt };
}

async function migrateSettings() {
  const digits = (href: string) => href.replace(/\D/g, "").slice(-10);
  const fields = {
    name: site.name,
    shortName: site.shortName,
    legalName: site.legalName,
    phone: digits(site.phoneHref),
    whatsapp: digits(site.whatsappHref),
    email: site.email,
    responseTime: site.responseTime,
    address: { ...site.address },
    directionsUrl: site.directionsUrl,
    mapEmbedUrl: site.mapEmbedUrl,
    ...(site.geo ? { geo: { ...site.geo } } : {}),
    hoursDisplay: site.hoursDisplay,
    hours: { days: [...site.hours.days], opens: site.hours.opens, closes: site.hours.closes },
    googleRating: site.googleRating,
    googleReviewCount: site.googleReviewCount,
    googleReviewsUrl: site.googleReviewsUrl,
    ratingUpdatedAt: RATING_RECORDED,
    foundedYear: site.foundedYear,
    yearsExperience: site.yearsExperience,
    designsDelivered: site.designsDelivered,
    projectsBuilt: site.projectsBuilt,
    cityCount: site.cityCount,
    founder: { name: site.founder.name, role: site.founder.role },
    coFounder: { name: site.coFounder.name, role: site.coFounder.role },
    socials: { ...site.socials },
    youtubeChannel: site.youtubeChannel,
    ogImage: await pageImage(site.ogImage.url, site.ogImage.alt),
    interiorsHero: await pageImage(interiorsHero.src, interiorsHero.alt),
    designHero: await pageImage(designHero.src, designHero.alt),
    // The CTA panel shows the same dusk render as the design hero (components/site/site-cta.tsx).
    ctaBackground: await pageImage(designHero.src, designHero.alt),
  };
  if (DRY) {
    console.log("Site settings:", JSON.stringify({ ...fields, mapEmbedUrl: "…" }, null, 2));
    return;
  }
  await client
    .transaction()
    .createIfNotExists({ _id: SINGLETONS.siteSettings, _type: "siteSettings" })
    .patch(SINGLETONS.siteSettings, (p) => p.set(fields))
    .commit();
  console.log("Site settings: written.");
}

async function migrateInteriorsPage() {
  // Real IDs exist only after the photo step; in a dry run, show the legacy IDs instead.
  const ids = DRY ? null : await photoIdsByLegacyId();
  const ref = (legacyId: string) => {
    const id = ids ? ids.get(legacyId) : `dry:${legacyId}`;
    if (!id) throw new Error(`Photo ${legacyId} is missing in Sanity`);
    return { _type: "reference", _ref: id };
  };
  const spaces = interiors.spaces.items.map((card) => ({
    _key: `space-${card.image}`,
    _type: "interiorsSpace",
    title: card.title,
    photo: ref(card.image),
  }));
  const gallery = interiorImages.map((img) => ({
    _key: `gallery-${img.id}`,
    _type: "interiorsGalleryItem",
    photo: ref(img.id),
    room: img.tag,
  }));
  if (DRY) {
    console.log(`Interiors page: ${spaces.length} Spaces cards (${spaces.map((s) => s.title).join(", ")})`);
    console.log(`Interiors page: ${gallery.length} gallery entries: ${gallery.map((g) => `${g.photo._ref.slice(4)} ${g.room}`).join(" · ")}`);
    return;
  }
  await client
    .transaction()
    .createIfNotExists({ _id: SINGLETONS.interiorsPage, _type: "interiorsPage" })
    .patch(SINGLETONS.interiorsPage, (p) => p.set({ spaces, gallery }))
    .commit();
  console.log(`Interiors page: ${spaces.length} Spaces cards, ${gallery.length} gallery entries written.`);
}

async function main() {
  const { projectId, dataset } = client.config();
  console.log(`${DRY ? "DRY RUN (nothing is written)" : "Migrating"} into ${projectId}/${dataset}\n`);

  const photos = allPhotos();
  const problems = checkPhotos(photos);
  if (problems.length) throw new Error(`Fix these before migrating:\n  ${problems.join("\n  ")}`);
  const extras = await extraFiles(photos);

  const before = await counts();
  console.log("Before:", before);

  await migratePhotos(photos);
  await migrateExtraFiles(extras);
  await migrateSettings();
  await migrateInteriorsPage();

  if (!DRY) console.log("After:", await counts());
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
