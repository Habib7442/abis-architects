import { defineField, defineType } from "sanity";
import { SplitVerticalIcon } from "@sanity/icons/SplitVertical";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { PHOTO_LOCATIONS, WATERMARK_CORNERS } from "./options";

/**
 * One Design vs Reality before/after pair (spec 0001 task 13).
 * Home shows only pairs with `showOnHome` ticked, in `orderRank` order.
 */
export const designRealityPair = defineType({
  name: "designRealityPair",
  title: "Design vs Reality pair",
  type: "document",
  icon: SplitVerticalIcon,
  fields: [
    defineField({
      name: "name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      type: "string",
      options: { list: [...PHOTO_LOCATIONS] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "render",
      title: "3D design",
      type: "object",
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
          validation: (rule) => rule.required().min(10).max(200),
        }),
        defineField({
          name: "watermark",
          type: "string",
          options: { list: WATERMARK_CORNERS, layout: "radio", direction: "horizontal" },
          initialValue: "none",
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "built",
      title: "Real building",
      type: "object",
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
          validation: (rule) => rule.required().min(10).max(200),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "builtLabel",
      title: "Built pill label",
      type: "string",
      description: 'For example "On site" or "Built".',
      initialValue: "Built",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "showOnHome",
      title: "Show on home page",
      type: "boolean",
      initialValue: false,
    }),
    orderRankField({ type: "designRealityPair" }),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: { title: "name", location: "location", showOnHome: "showOnHome", media: "built.image" },
    prepare: ({ title, location, showOnHome, media }) => ({
      title: title || "Untitled pair",
      subtitle: [location, showOnHome ? "On home" : null].filter(Boolean).join(" · "),
      media,
    }),
  },
});
