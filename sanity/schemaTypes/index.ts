import type { SchemaTypeDefinition } from "sanity";
import { interiorsPage } from "./interiorsPage";
import { photo } from "./photo";
import { siteSettings } from "./siteSettings";

export const schemaTypes: SchemaTypeDefinition[] = [siteSettings, interiorsPage, photo];

/** Singleton document IDs. Each is fixed; the Studio can't create a second one or delete it. */
export const SINGLETONS = { siteSettings: "siteSettings", interiorsPage: "interiorsPage" } as const;
