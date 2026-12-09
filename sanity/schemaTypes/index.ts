import type { SchemaTypeDefinition } from "sanity";
import { designRealityPair } from "./designRealityPair";
import { interiorsPage } from "./interiorsPage";
import { photo } from "./photo";
import { project } from "./project";
import { showcaseCard } from "./showcaseCard";
import { siteSettings } from "./siteSettings";

export const schemaTypes: SchemaTypeDefinition[] = [
  siteSettings,
  interiorsPage,
  photo,
  project,
  showcaseCard,
  designRealityPair,
];

/** Singleton document IDs. Each is fixed; the Studio can't create a second one or delete it. */
export const SINGLETONS = { siteSettings: "siteSettings", interiorsPage: "interiorsPage" } as const;
