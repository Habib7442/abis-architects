import { defineField, defineType } from "sanity";
import { CogIcon } from "@sanity/icons/Cog";
import { WEEKDAYS } from "./options";
import { INDIAN_MOBILE, TIME_24H, imageSize } from "./validation";

/**
 * The site settings singleton (spec 0001). Fixed `_id: "siteSettings"`; the Studio can't create a
 * second one or delete it (sanity.config.ts). Every field the site shows is required, so an empty
 * value fails the build instead of rendering a gap (AC-11). Credentials, licences, awards, founder
 * photos, the nav, `siteUrl` and `estimateHref` stay in lib/site.ts on purpose.
 */

const required = <R extends { required: () => R }>(rule: R) => rule.required();

/** A page image: the image with its alt text, both required. */
function pageImage(
  name: string,
  title: string,
  description: string,
  minSize?: { width: number; height: number },
) {
  return defineField({
    name,
    title,
    type: "object",
    group: "images",
    description,
    validation: (rule) => rule.required(),
    fields: [
      defineField({
        name: "image",
        type: "image",
        options: { hotspot: true },
        validation: (rule) =>
          rule.required().custom((value) => {
            if (!minSize) return true;
            const size = imageSize(value);
            if (!size) return true;
            return size.width >= minSize.width && size.height >= minSize.height
              ? true
              : `Use an image at least ${minSize.width} x ${minSize.height} pixels (this one is ${size.width} x ${size.height}).`;
          }),
      }),
      defineField({
        name: "alt",
        title: "Alternative text",
        type: "string",
        validation: (rule) => rule.required().min(10).max(200),
      }),
    ],
  });
}

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "business", title: "Business", default: true },
    { name: "contact", title: "Contact & hours" },
    { name: "rating", title: "Rating & figures" },
    { name: "people", title: "People & socials" },
    { name: "images", title: "Page images" },
  ],
  fields: [
    // Business
    defineField({ name: "name", type: "string", group: "business", validation: required }),
    defineField({ name: "shortName", type: "string", group: "business", validation: required }),
    defineField({ name: "legalName", type: "string", group: "business", validation: required }),

    // Contact
    defineField({
      name: "phone",
      type: "string",
      group: "contact",
      description: "10 digits, without +91. The site adds +91 to links and the display.",
      validation: (rule) =>
        rule.required().regex(INDIAN_MOBILE, { name: "Indian mobile number (10 digits, starts with 6 to 9)" }),
    }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp number",
      type: "string",
      group: "contact",
      description: "10 digits, without +91.",
      validation: (rule) =>
        rule.required().regex(INDIAN_MOBILE, { name: "Indian mobile number (10 digits, starts with 6 to 9)" }),
    }),
    defineField({
      name: "email",
      type: "string",
      group: "contact",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "responseTime",
      type: "string",
      group: "contact",
      description: 'Shown as "We reply …", for example "within one working day".',
      validation: required,
    }),
    defineField({
      name: "address",
      type: "object",
      group: "contact",
      validation: (rule) => rule.required(),
      fields: [
        defineField({ name: "street", type: "string", validation: required }),
        defineField({ name: "city", type: "string", validation: required }),
        defineField({ name: "region", type: "string", validation: required }),
        defineField({ name: "postalCode", type: "string", validation: required }),
        defineField({
          name: "country",
          type: "string",
          description: "Two letter country code, for example IN.",
          validation: (rule) => rule.required().length(2).uppercase(),
        }),
      ],
    }),
    defineField({
      name: "directionsUrl",
      title: "Directions URL",
      type: "url",
      group: "contact",
      validation: required,
    }),
    defineField({
      name: "mapEmbedUrl",
      title: "Map embed URL",
      type: "url",
      group: "contact",
      description: "The Google Maps embed link used on /contact.",
      validation: required,
    }),
    defineField({
      name: "geo",
      title: "Office coordinates",
      type: "object",
      group: "contact",
      description: "Optional. Leave empty until the exact office coordinates are known.",
      fields: [
        defineField({ name: "latitude", type: "number", validation: (rule) => rule.min(-90).max(90) }),
        defineField({ name: "longitude", type: "number", validation: (rule) => rule.min(-180).max(180) }),
      ],
      validation: (rule) =>
        rule.custom((value: { latitude?: number; longitude?: number } | undefined) => {
          if (!value) return true;
          const hasLat = typeof value.latitude === "number";
          const hasLng = typeof value.longitude === "number";
          return hasLat === hasLng ? true : "Fill in both latitude and longitude, or neither.";
        }),
    }),
    defineField({
      name: "hoursDisplay",
      title: "Hours (as shown)",
      type: "string",
      group: "contact",
      description: 'For example "Mon to Sat, 10:00 AM to 7:00 PM". No dashes.',
      validation: required,
    }),
    defineField({
      name: "hours",
      title: "Hours (for Google)",
      type: "object",
      group: "contact",
      validation: (rule) => rule.required(),
      fields: [
        defineField({
          name: "days",
          type: "array",
          of: [{ type: "string" }],
          options: { list: [...WEEKDAYS], layout: "grid" },
          validation: (rule) => rule.required().min(1).unique(),
        }),
        defineField({
          name: "opens",
          type: "string",
          description: "24 hour time, for example 10:00.",
          validation: (rule) => rule.required().regex(TIME_24H, { name: "HH:mm" }),
        }),
        defineField({
          name: "closes",
          type: "string",
          description: "24 hour time, for example 19:00.",
          validation: (rule) => rule.required().regex(TIME_24H, { name: "HH:mm" }),
        }),
      ],
    }),

    // Rating and figures
    defineField({
      name: "googleRating",
      type: "number",
      group: "rating",
      description: "From Google only, never estimated. One decimal, for example 4.8.",
      validation: (rule) => rule.required().min(1).max(5).precision(1),
    }),
    defineField({
      name: "googleReviewCount",
      type: "number",
      group: "rating",
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: "googleReviewsUrl",
      title: "Google reviews URL",
      type: "url",
      group: "rating",
      validation: required,
    }),
    defineField({
      name: "ratingUpdatedAt",
      title: "Rating last checked",
      type: "date",
      group: "rating",
      validation: required,
    }),
    defineField({
      name: "foundedYear",
      type: "number",
      group: "rating",
      validation: (rule) => rule.required().integer().min(1990).max(2100),
    }),
    ...(
      [
        ["yearsExperience", "Years of experience", 'Number only. The site adds the "+".'],
        ["designsDelivered", "Designs delivered", 'Number only. The site adds the "+".'],
        ["projectsBuilt", "Projects built", 'Number only. The site adds the "+".'],
        ["cityCount", "Cities served", "Number only."],
      ] as const
    ).map(([name, title, description]) =>
      defineField({
        name,
        title,
        type: "number",
        group: "rating",
        description,
        validation: (rule) => rule.required().integer().min(0),
      }),
    ),

    // People and socials
    ...(["founder", "coFounder"] as const).map((name) =>
      defineField({
        name,
        title: name === "founder" ? "Founder" : "Co-founder",
        type: "object",
        group: "people",
        description: "The photo stays in the site code for now.",
        validation: (rule) => rule.required(),
        fields: [
          defineField({ name: "name", type: "string", validation: required }),
          defineField({ name: "role", type: "string", validation: required }),
        ],
      }),
    ),
    defineField({
      name: "socials",
      type: "object",
      group: "people",
      validation: (rule) => rule.required(),
      fields: [
        defineField({ name: "instagram", type: "url", validation: required }),
        defineField({ name: "facebook", type: "url", validation: required }),
        defineField({ name: "linkedin", title: "LinkedIn", type: "url", validation: required }),
      ],
    }),
    defineField({
      name: "youtubeChannel",
      title: "YouTube channel",
      type: "url",
      group: "people",
      validation: required,
    }),

    // Page images
    pageImage(
      "ogImage",
      "Share image",
      "Shown when a page is shared on WhatsApp or social media. At least 1200 x 630; the site crops it to that shape.",
      { width: 1200, height: 630 },
    ),
    pageImage("interiorsHero", "Interiors hero", "The large photo at the top of /interiors."),
    pageImage("designHero", "Design hero", "The large render at the top of /design."),
    pageImage("ctaBackground", "Call to action background", "The photo behind the closing call to action."),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
