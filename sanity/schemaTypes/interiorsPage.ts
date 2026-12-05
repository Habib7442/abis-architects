import { defineArrayMember, defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";
import { INTERIOR_ROOMS, INTERIOR_SPACES } from "./options";

/**
 * The /interiors page singleton (spec 0001, gallery per spec 0002). Fixed `_id: "interiorsPage"`.
 * The gallery list alone decides which photos show on /interiors, in what order and under which
 * room. Photo references are strong, so a listed photo can't be deleted (AC-9, AC-G6).
 */

/** A reference's `_ref`, for the uniqueness checks below. */
const refOf = (item: unknown) => (item as { photo?: { _ref?: string } } | undefined)?.photo?._ref;

export const interiorsPage = defineType({
  name: "interiorsPage",
  title: "Interiors page",
  type: "document",
  icon: HomeIcon,
  fields: [
    defineField({
      name: "spaces",
      title: "Spaces cards",
      type: "array",
      description: "The five room cards. Drag to reorder. The card text stays in the site code, matched by title.",
      of: [
        defineArrayMember({
          name: "interiorsSpace",
          type: "object",
          fields: [
            defineField({
              name: "title",
              type: "string",
              options: { list: [...INTERIOR_SPACES] },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "photo",
              type: "reference",
              to: [{ type: "photo" }],
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { title: "title", legacyId: "photo.legacyId", media: "photo.image" },
            prepare: ({ title, legacyId, media }) => ({ title, subtitle: legacyId, media }),
          },
        }),
      ],
      validation: (rule) =>
        rule
          .required()
          .length(5)
          .custom((items: { title?: string }[] | undefined) => {
            const titles = (items ?? []).map((i) => i.title).filter(Boolean);
            return new Set(titles).size === titles.length ? true : "Each card title can be used only once.";
          }),
    }),
    defineField({
      name: "gallery",
      type: "array",
      description:
        "The photos on /interiors, in this order. Drag to reorder. Each entry needs a room, which sets its filter. Puja rooms show under All only.",
      of: [
        defineArrayMember({
          name: "interiorsGalleryItem",
          title: "Gallery photo",
          type: "object",
          fields: [
            defineField({
              name: "photo",
              type: "reference",
              to: [{ type: "photo" }],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "room",
              type: "string",
              options: { list: [...INTERIOR_ROOMS] },
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { room: "room", legacyId: "photo.legacyId", media: "photo.image" },
            prepare: ({ room, legacyId, media }) => ({
              title: room || "No room chosen",
              subtitle: legacyId,
              media,
            }),
          },
        }),
      ],
      validation: (rule) =>
        rule
          .required()
          .min(1)
          .custom((items: unknown[] | undefined) => {
            const refs = (items ?? []).map(refOf).filter(Boolean);
            return new Set(refs).size === refs.length ? true : "The same photo is in the gallery twice.";
          }),
    }),
  ],
  preview: { prepare: () => ({ title: "Interiors page" }) },
});
