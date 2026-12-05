"use client";

/**
 * Sanity Studio, embedded at /studio (spec 0001). Editors sign in with their Sanity account;
 * roles are managed at sanity.io/manage.
 */
import { defineConfig, defineSingleton } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { SINGLETONS, schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

const singletonIds: string[] = Object.values(SINGLETONS);

/** Actions a singleton must not offer: it can't be deleted, copied or taken offline. */
const BLOCKED_SINGLETON_ACTIONS = new Set(["delete", "duplicate", "unpublish"]);

export default defineConfig({
  name: "default",
  title: "ABIS Architects",
  basePath: "/studio",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  document: {
    // The registry hides "create new" for these types and pins each to its fixed ID.
    singletons: [
      defineSingleton({ documentId: SINGLETONS.siteSettings, schemaType: "siteSettings" }),
      defineSingleton({ documentId: SINGLETONS.interiorsPage, schemaType: "interiorsPage" }),
    ],
    actions: (prev, { documentId }) =>
      documentId && singletonIds.includes(documentId)
        ? prev.filter(({ action }) => !action || !BLOCKED_SINGLETON_ACTIONS.has(action))
        : prev,
  },
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
});
