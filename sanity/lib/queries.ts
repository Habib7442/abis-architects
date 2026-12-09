import { cacheLife, cacheTag } from "next/cache";
import { defineQuery } from "next-sanity";
import type { GalleryCategory, ProjectCategory, ProjectStatus, WatermarkCorner } from "@/lib/project-types";
import { site as codeSite, type Person } from "@/lib/site";
import { client } from "./client";
import { sanityImageUrl, type SanityImageData } from "./image";

/**
 * Server read functions (spec 0001, Feature design). Each is `'use cache'` + `cacheLife('max')` +
 * `cacheTag('sanity')`: the result is cached until the Sanity webhook refreshes the `sanity` tag.
 * If a background refresh fails, Next keeps serving the last good result (AC-11).
 */

/* ------------------------------------------------------------------ GROQ */

/**
 * The standard image projection (asset metadata, crop, hotspot, alt) as one object, for an image
 * field and an alt field that sit side by side in the current scope.
 */
const image = (field: string, alt: string) => /* groq */ `{
  "asset": ${field}.asset->{ _id, url, metadata { lqip, dimensions { width, height } } },
  "crop": ${field}.crop,
  "hotspot": ${field}.hotspot,
  "alt": ${alt}
}`;

/** A page image field (`{image, alt}`) as one SanityImageData. */
const pageImage = (field: string) => /* groq */ `"${field}": ${image(`${field}.image`, `${field}.alt`)}`;

/** A photo document, with its image and alt text as one SanityImageData. */
const PHOTO = /* groq */ `{
  _id,
  legacyId,
  kind,
  category,
  location,
  status,
  watermark,
  "image": ${image("image", "alt")}
}`;

const SITE_QUERY = defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{
  name, shortName, legalName,
  phone, whatsapp, email, responseTime,
  address, directionsUrl, mapEmbedUrl, geo,
  hoursDisplay, hours,
  googleRating, googleReviewCount, googleReviewsUrl, ratingUpdatedAt,
  foundedYear, yearsExperience, designsDelivered, projectsBuilt, cityCount,
  founder, coFounder,
  socials, youtubeChannel,
  ${pageImage("ogImage")},
  ${pageImage("interiorsHero")},
  ${pageImage("designHero")},
  ${pageImage("ctaBackground")}
}`);

const INTERIORS_QUERY = defineQuery(`*[_type == "interiorsPage" && _id == "interiorsPage"][0]{
  "spaces": spaces[defined(photo->_id)]{ title, "photo": photo-> ${PHOTO} },
  "gallery": gallery[defined(photo->_id)]{ room, "photo": photo-> ${PHOTO} }
}`);

const PHOTOS_QUERY = defineQuery(`*[_type == "photo" && $showOn in showOn] | order(orderRank) ${PHOTO}`);

const CURRENTLY_BUILDING_QUERY = defineQuery(`*[_type == "photo" && status == "under-construction"] | order(legacyId desc, _createdAt desc) ${PHOTO}`);

const PHOTOS_BY_LEGACY_ID_QUERY = defineQuery(`*[_type == "photo" && legacyId in $ids] ${PHOTO}`);

const SHOWCASE_QUERY = defineQuery(`*[_type == "showcaseCard" && defined(photo->_id)] | order(orderRank) {
  "slug": slug.current,
  name,
  category,
  location,
  status,
  cropPosition,
  cropOrigin,
  "image": photo-> ${image("image", "alt")}
}`);

const PAIRS_QUERY = defineQuery(`*[_type == "designRealityPair" && ($homeOnly == false || showOnHome == true)] | order(orderRank) {
  name,
  location,
  "render": {
    ...${image("render.image", "render.alt")},
    "watermark": render.watermark
  },
  "built": ${image("built.image", "built.alt")},
  builtLabel
}`);

const PROJECT_PROJECTION = /* groq */ `{
  "slug": slug.current,
  name,
  category,
  location,
  status,
  services,
  description,
  "photos": photos[defined(@->_id)]-> ${PHOTO},
  estimateType,
  "pair": select(
    defined(pair.design->_id) && defined(pair.built->_id) => {
      "design": pair.design-> ${PHOTO},
      "built": pair.built-> ${PHOTO},
      "builtLabel": pair.builtLabel
    },
    null
  )
}`;

const PROJECTS_QUERY = defineQuery(`*[_type == "project"] | order(orderRank) ${PROJECT_PROJECTION}`);

const PROJECT_BY_SLUG_QUERY = defineQuery(`*[_type == "project" && slug.current == $slug][0] ${PROJECT_PROJECTION}`);

/* ------------------------------------------------------------------ Types */

type Address = { street: string; city: string; region: string; postalCode: string; country: string };

type SettingsDoc = {
  name: string;
  shortName: string;
  legalName: string;
  phone: string;
  whatsapp: string;
  email: string;
  responseTime: string;
  address: Address;
  directionsUrl: string;
  mapEmbedUrl: string;
  geo: { latitude?: number; longitude?: number } | null;
  hoursDisplay: string;
  hours: { days: string[]; opens: string; closes: string };
  googleRating: number;
  googleReviewCount: number;
  googleReviewsUrl: string;
  ratingUpdatedAt: string;
  foundedYear: number;
  yearsExperience: number;
  designsDelivered: number;
  projectsBuilt: number;
  cityCount: number;
  founder: { name: string; role: string };
  coFounder: { name: string; role: string };
  socials: { instagram: string; facebook: string; linkedin: string };
  youtubeChannel: string;
  ogImage: SanityImageData;
  interiorsHero: SanityImageData;
  designHero: SanityImageData;
  ctaBackground: SanityImageData;
};

/** The settings in today's `site` shape (lib/site.ts), plus the page images. */
export type Site = Omit<SettingsDoc, "phone" | "whatsapp" | "geo" | "founder" | "coFounder" | "ogImage"> & {
  phoneDisplay: string;
  phoneHref: string;
  whatsappHref: string;
  geo: { latitude: number; longitude: number } | null;
  founder: Person;
  coFounder: Person;
  /** Absolute 1200x630 URL for Open Graph and Twitter cards. */
  ogImage: { url: string; width: number; height: number; alt: string };
  // Code only (spec 0001, Settled in this spec): verified facts that an editor slip must not change.
  credentials: string;
  architectLicences: string[];
  awards: { title: string; sub: string; schemaName: string }[];
};

/** A photo in today's `ProjectImage` shape, plus its Sanity image for `SanityImage` and URLs. */
export type SanityPhoto = {
  id: string;
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
  category: GalleryCategory;
  location: string | null;
  status: ProjectStatus | null;
  watermark: WatermarkCorner | null;
  alt: string;
  kind: "render" | "site";
  image: SanityImageData;
};

type PhotoDoc = {
  _id: string;
  legacyId: string | null;
  kind: "render" | "site";
  category: GalleryCategory;
  location: string | null;
  status: ProjectStatus | null;
  watermark: WatermarkCorner | "none" | null;
  image: SanityImageData;
};

/* ------------------------------------------------------------------ Checks */

/** Every settings field the site shows. An empty one fails the build, naming the field (AC-11). */
const REQUIRED_SETTINGS = [
  "name", "shortName", "legalName", "phone", "whatsapp", "email", "responseTime",
  "address.street", "address.city", "address.region", "address.postalCode", "address.country",
  "directionsUrl", "mapEmbedUrl", "hoursDisplay", "hours.days", "hours.opens", "hours.closes",
  "googleRating", "googleReviewCount", "googleReviewsUrl", "ratingUpdatedAt",
  "foundedYear", "yearsExperience", "designsDelivered", "projectsBuilt", "cityCount",
  "founder.name", "founder.role", "coFounder.name", "coFounder.role",
  "socials.instagram", "socials.facebook", "socials.linkedin", "youtubeChannel",
  "ogImage.asset", "ogImage.alt", "interiorsHero.asset", "interiorsHero.alt",
  "designHero.asset", "designHero.alt", "ctaBackground.asset", "ctaBackground.alt",
] as const;

function missingFields(doc: Record<string, unknown>, paths: readonly string[]): string[] {
  return paths.filter((path) => {
    const value = path.split(".").reduce<unknown>((v, key) => (v as Record<string, unknown> | null)?.[key], doc);
    return value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
  });
}

/* ------------------------------------------------------------------ Mapping */

const IN = "91";

function toPhoto(doc: PhotoDoc): SanityPhoto {
  const { width, height } = doc.image.asset.metadata.dimensions;
  return {
    id: doc.legacyId ?? doc._id,
    src: doc.image.asset.url,
    width,
    height,
    blurDataURL: doc.image.asset.metadata.lqip ?? "",
    category: doc.category,
    location: doc.location ?? null,
    status: doc.status ?? null,
    // Only renders carry a watermark (spec 0001, photo.watermark).
    watermark: doc.kind === "render" && doc.watermark && doc.watermark !== "none" ? doc.watermark : null,
    alt: doc.image.alt,
    kind: doc.kind,
    image: doc.image,
  };
}

/* ------------------------------------------------------------------ Read functions */

/**
 * The site settings in today's `site` shape (spec 0001, Value sourcing). `phoneHref`,
 * `whatsappHref` and `phoneDisplay` are derived from the 10 digit numbers; credentials, licences,
 * awards and the founder photos are merged in from lib/site.ts.
 */
export async function getSite(): Promise<Site> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const doc = await client.fetch<SettingsDoc | null>(SITE_QUERY);
  if (!doc) throw new Error("Sanity has no published siteSettings document. Run `npm run sanity:migrate` and publish it.");
  const missing = missingFields(doc as unknown as Record<string, unknown>, REQUIRED_SETTINGS);
  if (missing.length) throw new Error(`Sanity siteSettings is missing: ${missing.join(", ")}. Fill these in /studio and publish.`);

  const { phone, whatsapp, geo, founder, coFounder, ogImage, ...rest } = doc;
  return {
    ...rest,
    phoneDisplay: `+${IN} ${phone.slice(0, 5)} ${phone.slice(5)}`,
    phoneHref: `tel:+${IN}${phone}`,
    whatsappHref: `https://wa.me/${IN}${whatsapp}`,
    geo:
      typeof geo?.latitude === "number" && typeof geo?.longitude === "number"
        ? { latitude: geo.latitude, longitude: geo.longitude }
        : null,
    founder: { ...founder, photo: codeSite.founder.photo },
    coFounder: { ...coFounder, photo: codeSite.coFounder.photo },
    ogImage: {
      url: sanityImageUrl(ogImage, { width: 1200, aspect: 1200 / 630 }),
      width: 1200,
      height: 630,
      alt: ogImage.alt,
    },
    credentials: codeSite.credentials,
    architectLicences: codeSite.architectLicences,
    awards: codeSite.awards,
  };
}

export type InteriorsPageData = {
  spaces: { title: string; photo: SanityPhoto }[];
  gallery: (SanityPhoto & { tag: string })[];
};

/**
 * The /interiors Spaces cards and gallery (spec 0001, spec 0002). The gallery keeps the list's
 * order, and each entry's room becomes its `tag`, matching today's `InteriorImage`. An entry whose
 * photo isn't published is dropped, so no empty tile renders.
 */
export async function getInteriorsPage(): Promise<InteriorsPageData> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const doc = await client.fetch<{
    spaces: { title: string; photo: PhotoDoc }[] | null;
    gallery: { room: string; photo: PhotoDoc }[] | null;
  } | null>(INTERIORS_QUERY);
  if (!doc) throw new Error("Sanity has no published interiorsPage document. Run `npm run sanity:migrate` and publish it.");
  return {
    spaces: (doc.spaces ?? []).map((s) => ({ title: s.title, photo: toPhoto(s.photo) })),
    gallery: (doc.gallery ?? []).map((g) => ({ ...toPhoto(g.photo), tag: g.room })),
  };
}

/** Photos for the Projects (/construction) or Design gallery, in drag order (`orderRank`). */
export async function getPhotos(showOn: "projects" | "design"): Promise<SanityPhoto[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const docs = await client.fetch<PhotoDoc[]>(PHOTOS_QUERY, { showOn });
  return docs.map(toPhoto);
}

/** Real site photos of work in progress (`status == "under-construction"`), newest first. */
export async function getCurrentlyBuilding(): Promise<SanityPhoto[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const docs = await client.fetch<PhotoDoc[]>(CURRENTLY_BUILDING_QUERY);
  return docs.map(toPhoto);
}

/**
 * Photos by their legacy ID (for example `26-104`), in no set order. A bridge for the flagship
 * cards, whose data stays in lib/projects.ts until the `project` type lands (spec 0001 task 14).
 * A photo that isn't published is simply absent.
 */
export async function getPhotosByLegacyId(ids: string[]): Promise<SanityPhoto[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const docs = await client.fetch<PhotoDoc[]>(PHOTOS_BY_LEGACY_ID_QUERY, { ids });
  return docs.map(toPhoto);
}

export type SanityShowcaseCard = {
  slug: string;
  name: string;
  category: ProjectCategory;
  location: string | null;
  status?: ProjectStatus;
  image: SanityImageData & { src: string };
  crop?: { position: string; origin: string };
};

/** Home "Our projects" showcase cards from Sanity, in drag order (`orderRank`). */
export async function getShowcase(): Promise<SanityShowcaseCard[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const docs = await client.fetch<
    {
      slug: string;
      name: string;
      category: ProjectCategory;
      location: string | null;
      status: ProjectStatus | null;
      cropPosition: string | null;
      cropOrigin: string | null;
      image: SanityImageData;
    }[]
  >(SHOWCASE_QUERY);

  return docs.map((d) => ({
    slug: d.slug,
    name: d.name,
    category: d.category,
    location: d.location ?? null,
    ...(d.status ? { status: d.status } : {}),
    image: { ...d.image, src: d.image.asset.url },
    ...(d.cropPosition && d.cropOrigin ? { crop: { position: d.cropPosition, origin: d.cropOrigin } } : {}),
  }));
}

export type SanityPairShot = {
  src: string;
  alt: string;
  image: SanityImageData;
  crop?: { position: string; origin: string };
};

export type SanityDesignRealityPair = {
  name: string;
  location: string;
  design: SanityPairShot;
  built: SanityPairShot & { label: string };
};

const WATERMARK_ORIGIN: Record<Exclude<WatermarkCorner, never>, string> = {
  tl: "100% 100%",
  tr: "0% 100%",
  bl: "100% 0%",
  br: "0% 0%",
};

/** Design vs Reality pairs from Sanity, in drag order (`orderRank`). */
export async function getPairs({ homeOnly = false }: { homeOnly?: boolean } = {}): Promise<SanityDesignRealityPair[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const docs = await client.fetch<
    {
      name: string;
      location: string;
      render: SanityImageData & { watermark?: WatermarkCorner | "none" | null };
      built: SanityImageData;
      builtLabel: string;
    }[]
  >(PAIRS_QUERY, { homeOnly });

  return docs.map((d) => {
    const wm = d.render.watermark && d.render.watermark !== "none" ? d.render.watermark : null;
    return {
      name: d.name,
      location: d.location,
      design: {
        src: d.render.asset.url,
        alt: d.render.alt,
        image: d.render,
        ...(wm ? { crop: { position: "50% 50%", origin: WATERMARK_ORIGIN[wm] } } : {}),
      },
      built: {
        label: d.builtLabel,
        src: d.built.asset.url,
        alt: d.built.alt,
        image: d.built,
      },
    };
  });
}

export type SanityProject = {
  slug: string;
  name: string;
  category: string;
  location: string;
  status?: ProjectStatus;
  services: string[] | null;
  description: string[];
  photos: SanityPhoto[];
  estimateType: string;
  pair?: {
    design: SanityPhoto;
    built: SanityPhoto;
    builtLabel: string;
  };
};

type ProjectDoc = {
  slug: string;
  name: string;
  category: string;
  location: string;
  status: ProjectStatus | null;
  services: string[] | null;
  description: string[] | null;
  photos: PhotoDoc[] | null;
  estimateType: string;
  pair: { design: PhotoDoc; built: PhotoDoc; builtLabel: string } | null;
};

function toProject(d: ProjectDoc): SanityProject {
  return {
    slug: d.slug,
    name: d.name,
    category: d.category,
    location: d.location,
    ...(d.status ? { status: d.status } : {}),
    services: d.services?.length ? d.services : null,
    description: d.description ?? [],
    photos: (d.photos ?? []).map(toPhoto),
    estimateType: d.estimateType,
    ...(d.pair
      ? {
          pair: {
            design: toPhoto(d.pair.design),
            built: toPhoto(d.pair.built),
            builtLabel: d.pair.builtLabel,
          },
        }
      : {}),
  };
}

/** All flagship projects from Sanity, in drag order (`orderRank`). */
export async function getProjects(): Promise<SanityProject[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const docs = await client.fetch<ProjectDoc[]>(PROJECTS_QUERY);
  return docs.map(toProject);
}

/** One flagship project by slug from Sanity, or `null` when not found. */
export async function getProject(slug: string): Promise<SanityProject | null> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity");

  const doc = await client.fetch<ProjectDoc | null>(PROJECT_BY_SLUG_QUERY, { slug });
  return doc ? toProject(doc) : null;
}
