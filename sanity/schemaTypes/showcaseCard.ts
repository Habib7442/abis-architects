import { defineField, defineType } from "sanity";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { PHOTO_LOCATIONS, PHOTO_STATUSES, SHOWCASE_CATEGORIES } from "./options";

/**
 * One card in the home "Our projects" showcase (spec 0001 task 13).
 * References a `photo` document (strong ref, so deleting a used photo is blocked).
 */
export const showcaseCard = defineType({
  name: "showcaseCard",
  title: "Showcase card",
  type: "document",
  icon: ProjectsIcon,
  fields: [
    defineField({
      name: "name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      options: { list: [...SHOWCASE_CATEGORIES] },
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
      description: "Optional status badge on the card.",
      options: { list: PHOTO_STATUSES, layout: "radio", direction: "horizontal" },
    }),
    defineField({
      name: "photo",
      type: "reference",
      to: [{ type: "photo" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "cropPosition",
      title: "Crop position",
      type: "string",
      description: "CSS object-position (for example 45% 50%). Leave empty for centre.",
    }),
    defineField({
      name: "cropOrigin",
      title: "Watermark crop origin",
      type: "string",
      description: "CSS transform-origin (for example 0% 0%) when scaling out a corner watermark.",
    }),
    orderRankField({ type: "showcaseCard" }),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: { title: "name", category: "category", location: "location", media: "photo.image" },
    prepare: ({ title, category, location, media }) => ({
      title: title || "Untitled showcase card",
      subtitle: [category, location].filter(Boolean).join(" · "),
      media,
    }),
  },
});
