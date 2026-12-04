# 016: /interiors page

**Goal:** a dark /interiors service page from the user's brief: hero, what we design, services, gallery, how it works, why ABIS, FAQ, CTA.

**Files**
- `lib/content/interiors.ts`: copy, room tags for the gallery photos, and the hero image (17-079).
- `app/interiors/page.tsx`: the page, plus Service and FAQPage JSON-LD.
- `components/interiors/interiors-gallery.tsx`: a client wrapper around `MasonryGallery` (12 per page, filtered by room tag).
- `components/projects/masonry-gallery.tsx`: categories are now `string[]`, plus an optional `categoryOf` prop. The default (project category) keeps /construction unchanged.
- `components/site/site-cta.tsx`: the band is extracted as `CtaPanel` (with props). The site-wide CTA is hidden on /interiors, which renders its own.
- `components/estimate/estimate-form.tsx`: `?service=interiors|design|construction` preselects step 1.

**Photos:** only real ABIS interiors, 12 in total:
- Living rooms 4, Bedrooms 3, Puja rooms 1, Halls 4.
- 16-075 and 19-086 are skipped because they show people.
- 19-087 is skipped because it is an exterior.
- 16-076 and 16-077 are skipped because they duplicate 33-002 and 33-001.
- 22-089 and 24-090 are skipped (a screenshot and a collage).

**TODO(content):**
- Kitchen, wardrobe and office photos. Those cards show a dashed [PLACEHOLDER].
- ABIS to confirm the FAQ answers.

**Checks:**
- lint, tsc and build.
- Screenshots at 1440, 768 and 390 with no horizontal scroll.
- The estimate preselect.
