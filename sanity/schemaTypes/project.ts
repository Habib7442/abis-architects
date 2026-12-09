import { defineArrayMember, defineField, defineType } from "sanity";
import { CaseIcon } from "@sanity/icons/Case";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { ESTIMATE_TYPES, PHOTO_LOCATIONS, PHOTO_STATUSES, PROJECT_CATEGORIES } from "./options";

/**
 * Flagship project document (spec 0001 task 14).
 * Drives the Featured cards on /construction and the /projects/[slug] detail pages.
 */
export const project = defineType({
  name: "project",
  title: "Flagship project",
  type: "document",
  icon: CaseIcon,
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
      options: { list: [...PROJECT_CATEGORIES] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      type: "string",
      options: { list: [...PHOTO_LOCATIONS] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "status",
      type: "string",
      options: { list: PHOTO_STATUSES, layout: "radio", direction: "horizontal" },
    }),
    defineField({
      name: "services",
      type: "array",
      of: [{ type: "string" }],
      description: "Optional scope of work (for example Design, Construction).",
    }),
    defineField({
      name: "description",
      type: "array",
      of: [{ type: "text", rows: 3 }],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "photos",
      type: "array",
      description: "First photo is the project cover.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "photo" }],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "estimateType",
      title: "Estimator project type",
      type: "string",
      options: { list: [...ESTIMATE_TYPES] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "pair",
      title: "Design vs Reality pair (optional)",
      type: "object",
      fields: [
        defineField({
          name: "design",
          title: "3D design photo",
          type: "reference",
          to: [{ type: "photo" }],
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "built",
          title: "Real building photo",
          type: "reference",
          to: [{ type: "photo" }],
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "builtLabel",
          title: "Built pill label",
          type: "string",
          initialValue: "On site",
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    orderRankField({ type: "project" }),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: { title: "name", category: "category", location: "location", media: "photos.0.image" },
    prepare: ({ title, category, location, media }) => ({
      title: title || "Untitled project",
      subtitle: [category, location].filter(Boolean).join(" · "),
      media,
    }),
  },
});
