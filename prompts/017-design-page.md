# 017: /design page

**Goal:** a dark /design service page from the user's brief: hero, what you get, who it's for, 3D gallery, process, why our designs, Design vs Reality, a "build it too?" band and FAQ.

**Files**
- `lib/content/design.ts`: copy, plus the render gallery.
  - It holds 66 renders from slides 03 to 15. Skips from lib/projects still apply.
  - The renders are interleaved by type, so "All" opens with a mix.
- `app/design/page.tsx`: the page, plus Service and FAQPage JSON-LD.
- `components/design/design-gallery.tsx`: a masonry gallery filtered by Homes, Villas, Commercial and Religious.
- `components/site/site-cta.tsx`: the site-wide CTA is hidden on /design, because the next-step band carries the estimate button.

**Credentials:** the "Fumihiko Maki and B.V. Doshi" line comes from the existing About copy. The licences come from `site.architectLicences`.

**TODO(content):** the "Do you help with building approvals?" FAQ stays hidden until ABIS answers it.

**Checks:**
- lint, tsc and build.
- Screenshots at 1440, 768 and 390 with no horizontal scroll.
