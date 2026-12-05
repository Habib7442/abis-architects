import { defineField, defineType } from "sanity";
import { ImageIcon } from "@sanity/icons/Image";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { apiVersion } from "../env";
import {
  PHOTO_CATEGORIES,
  PHOTO_KINDS,
  PHOTO_LOCATIONS,
  PHOTO_STATUSES,
  SHOW_ON,
  WATERMARK_CORNERS,
} from "./options";

/**
 * One photo in the shared library (spec 0001, with the changes in spec 0002: `showOn` has two
 * optional choices and the room lives on the interiors gallery entry, not here).
 * `orderRank` orders the Projects and Design galleries only.
 */
export const photo = defineType({
  name: "photo",
  type: "document",
  icon: ImageIcon,
  fields: [
    defineField({
      name: "image",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "alt",
      title: "Alternative text",
      type: "string",
      description: "What the photo shows, for screen readers and Google. 10 to 200 characters.",
      validation: (rule) => rule.required().min(10).max(200),
    }),
    defineField({
      name: "kind",
      type: "string",
      description: "Renders show as 3D designs and can carry the ABIS watermark.",
      options: { list: PHOTO_KINDS, layout: "radio", direction: "horizontal" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      options: { list: [...PHOTO_CATEGORIES] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      type: "string",
      description: "Leave empty when the location is not confirmed; no location is shown then.",
      options: { list: [...PHOTO_LOCATIONS] },
    }),
    defineField({
      name: "status",
      type: "string",
      description: "Only when the photo shows it. Leave empty for renders.",
      options: { list: PHOTO_STATUSES, layout: "radio", direction: "horizontal" },
      hidden: ({ document }) => document?.kind === "render",
    }),
    defineField({
      name: "watermark",
      type: "string",
      description: "The corner with the ABIS watermark. The site crops it out of view.",
      options: { list: WATERMARK_CORNERS, layout: "radio", direction: "horizontal" },
      initialValue: "none",
      hidden: ({ document }) => document?.kind !== "render",
    }),
    defineField({
      name: "showOn",
      title: "Show on",
      type: "array",
      description:
        "Galleries this photo appears in, in the Gallery order list. Leave empty for a photo used only on the Interiors page or a project.",
      of: [{ type: "string" }],
      options: { list: SHOW_ON, layout: "grid" },
    }),
    defineField({
      name: "legacyId",
      title: "Legacy ID",
      type: "string",
      description: "The photo's ID from the old site files (for example 33-002). Set by the migration.",
      readOnly: true,
      validation: (rule) =>
        rule.custom(async (value, context) => {
          if (!value) return true;
          const id = context.document?._id.replace(/^drafts\./, "");
          const client = context.getClient({ apiVersion });
          const taken = await client.fetch<boolean>(
            `count(*[_type == "photo" && legacyId == $value && !(_id in [$id, "drafts." + $id])]) > 0`,
            { value, id },
          );
          return taken ? "Another photo already has this legacy ID." : true;
        }),
    }),
    orderRankField({ type: "photo" }),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: { alt: "alt", legacyId: "legacyId", category: "category", media: "image" },
    prepare: ({ alt, legacyId, category, media }) => ({
      title: alt || "Photo without alt text",
      subtitle: [legacyId, category].filter(Boolean).join(" · "),
      media,
    }),
  },
});
