# Verify: Sanity CMS phase 1 · spec 0001 (with 0002) · updated 2026-12-05
_Steps derived from spec 0001 and 0002 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

Covers build plan tasks 5, 6, 8, 9, 11 and 12. Steps for later tasks get appended as they land.

## UI / manual
- [ ] Run `npm run dev`, open `http://localhost:3000/studio`, sign in with Sanity → the Studio loads with no site header, footer, mobile action bar or WhatsApp button → AC-1
- [ ] View the page source of `/studio` → it has a `noindex` robots meta tag → AC-1
- [ ] Look at the sidebar → it shows, in order: Site settings, Interiors page, a divider, "Gallery order (Projects and Design)", "All photos" → AC-4
- [ ] Open the "create new document" menu → neither Site settings nor Interiors page is offered → AC-4
- [ ] Open Site settings and Interiors page → their action menus have no Delete, Duplicate or Unpublish → AC-4
- [ ] In All photos, create a photo with a 5 character alt text → publishing is blocked with a length error → AC-4
- [ ] On that photo, set Kind = Render → the Watermark field appears and Status hides; set Kind = Site photo → the reverse → AC-4
- [ ] The Legacy ID field is read only → AC-4
- [ ] Show on offers only "Projects gallery" and "Design gallery", and the photo publishes with both unticked → AC-G4
- [ ] Tick "Projects gallery" on a photo → it appears in "Gallery order" and can be dragged; untick both → it leaves that list but stays in All photos → AC-4, AC-G4
- [ ] In Interiors page, add the same photo to the gallery twice → publishing is blocked ("The same photo is in the gallery twice") → AC-G3
- [ ] Add a gallery entry with no room → publishing is blocked → AC-G3
- [ ] Remove every gallery entry → publishing is blocked (at least 1 entry) → AC-G3
- [ ] Add 4 or 6 Spaces cards, or the same card title twice → publishing is blocked → AC-4
- [ ] Drag gallery entries into a new order → the order sticks after publish → AC-G2
- [ ] Publish the Interiors page with a photo in the gallery, then try to delete that photo → the Studio refuses (strong reference) → AC-9, AC-G6
- [ ] In Site settings, enter phone `5123456789` or `+919051633891` → blocked; `9051633891` → accepted → AC-4
- [ ] Enter a Google rating of `4.85` or `6` → blocked; `4.8` → accepted → AC-4
- [ ] Upload a share image smaller than 1200 x 630 → blocked with the size in the message → AC-4
- [ ] Fill only the latitude in Office coordinates → blocked; fill both or neither → accepted → AC-4
- [ ] Leave any other Site settings field empty → publishing is blocked → AC-11

## Commands
- [ ] `npx sanity schema validate` (with `.env.local` loaded) → 0 errors, 0 warnings → AC-4
- [ ] `npx tsc --noEmit` → no output → AC-4
- [ ] `npm run lint` → clean
- [ ] `npm run build` → succeeds and lists `/studio/[[...tool]]` → AC-1
- [ ] Unset `NEXT_PUBLIC_SANITY_PROJECT_ID` and run `npm run build` → fails naming that variable → AC-11

## Migration (task 6)
- [ ] `npm run sanity:migrate -- --dry` → lists the photos, settings, 5 Spaces cards and 20 gallery entries; writes nothing → AC-10
- [ ] Run `npm run sanity:migrate` twice → the second run reports "0 to create, 20 to update" and its After counts equal its Before counts (20 photos, 22 images, 1 settings, 1 interiors page) → AC-10
- [ ] `npx sanity documents validate -y` → 22 valid documents, 0 errors, 0 warnings → AC-4
- [ ] Query the interiors gallery (`*[_id=="interiorsPage"][0].gallery[]{room, "id": photo->legacyId}`) → same 20 photos, order and rooms as `tagged` in lib/content/interiors.ts → AC-G1
- [ ] In the Studio, the 12 `s` photos have an empty Show on and the 8 numbered interiors photos have Projects → AC-G4
- [ ] Site settings in the Studio show the same phone, address, hours, rating and figures as lib/site.ts; Rating last checked is 2026-11-21 → AC-2 (source values)

## /interiors and CTA from Sanity (task 8)
- [ ] `npm run build`, `npx next start`, open `/interiors` at 1440px and 390px → hero (bedroom, framed a little below centre), 5 Spaces cards in order (Living rooms, Bedrooms, Modular kitchens, Offices & reception, Religious & community halls) with their text, and the small office photo shown whole over a blurred copy, as before → AC-5
- [ ] The gallery heading says "20 photos"; the first 12 tiles show, then Load more (8) → AC-5, AC-G1
- [ ] The tile order matches `tagged` in lib/content/interiors.ts (33-002 first, then s20-09, 19-082 …) → AC-G1
- [ ] Room pills read All · Living rooms · Bedrooms · Kitchens · Offices · Ceilings · Halls; no Puja rooms pill, and the puja room photo (17-081) appears under All only → AC-G5
- [ ] In DevTools Network, every hero, card and gallery image on `/interiors` loads from `cdn.sanity.io` with `w=` matching the rendered width and `auto=format` (AVIF or WebP); none load from `/_next/image?url=%2Finteriors` or `%2Fprojects` → AC-8
- [ ] Images show a blur placeholder while loading, and Lighthouse reports CLS below 0.1 on `/interiors` → AC-8
- [ ] Open `/about` (or any page with the site CTA) → the CTA background is the dusk render from `cdn.sanity.io`, framed as before with the watermark pushed out of frame → AC-5
- [ ] In the Studio, set a hotspot on the Interiors hero image in Site settings and publish (after task 9's webhook, or rebuild before it) → the hero's `object-position` follows the hotspot instead of `50% 60%`; clear it → back to `50% 60%` → AC-8
- [ ] Rename a Spaces card's title in the Studio to one not in lib/content/interiors.ts → the card shows its photo and title with no text (nothing invented); restore the title → text returns → AC-5
- [ ] Drag an entry in the Interiors page gallery and publish → `/interiors` order changes; `/construction` is unchanged → AC-G2

## /api/revalidate and the webhook (task 9)
- [ ] `npm run build`, `npx next start`, then POST to `/api/revalidate` with no `sanity-webhook-signature` header → 401 `{"message":"Invalid signature"}` → AC-3
- [ ] POST with a signature made from the wrong secret (`encodeSignatureHeader` from `@sanity/webhook`) → 401, and the next `/interiors` request is still `x-nextjs-cache: HIT` (nothing refreshed) → AC-3
- [ ] POST a non JSON body with a made up signature → 401 `{"message":"Invalid request"}` → AC-3
- [ ] GET `/api/revalidate` → 405 → AC-3
- [ ] Load `/interiors` twice (second is `HIT`), POST with a valid signature from `SANITY_REVALIDATE_SECRET` → 200 `{"revalidated":true}` after about 3s; the next `/interiors` load is `MISS` (rendered fresh), the one after is `HIT` → AC-3
- [ ] Remove `SANITY_REVALIDATE_SECRET` from the env and restart → POST returns 500 `{"message":"Revalidation is not configured"}` → AC-3
- [ ] After deploy: in sanity.io/manage → API → Webhooks, the webhook targets `<live URL>/api/revalidate`, POST, filter `_type in ["siteSettings","interiorsPage","photo","project","showcaseCard","designRealityPair"]`, triggers create, update and delete, secret = `SANITY_REVALIDATE_SECRET` → AC-3
- [ ] After deploy: change the phone in Site settings and publish → within 60 seconds the header, footer, contact form and the page source JSON-LD all show the new number, with no redeploy; change it back → AC-2
- [ ] After deploy: unpublish then republish an interiors gallery photo → the webhook's attempt log in sanity.io/manage shows 200 for both → AC-3

## All photos migrated (task 11)
- [ ] `npm run sanity:migrate -- --dry` → prints 125 photos (0 to create once migrated), 113 in the gallery order, 23 other images, and writes nothing → AC-10
- [ ] `npx sanity exec scripts/sanity/check-uploads.ts --with-user-token` → "Every local file is in Sanity" (149 files, 137 distinct; 12 are byte for byte copies stored once) → AC-10
- [ ] Same command → "Projects gallery: 113 photos, same order as today" and "Design gallery: 66 photos, same order as today" → AC-6 (data)
- [ ] `npm run sanity:migrate` twice → Before and After both read photos 125, assets 137 on the second run → AC-10
- [ ] In the Studio, "Gallery order (Projects and Design)" lists 113 photos starting 03-007, 03-008, 03-009; drag one, rerun the migration → the dragged position stays (orderRank is only set when missing) → AC-4
- [ ] In the Studio, open a render (for example 03-007) → kind Render, watermark set (bottom right for 03-007), status hidden; open a site photo (for example 31-001) → kind Site photo, status Under construction → AC-6 (data)
- [ ] In the Studio, "All photos" shows 125 photos, each with alt text; the 10 skipped raw images (logo, collage, text posts) are not photos, only images in the media picker → AC-4

## /construction and /design from Sanity (task 12)
- [x] `npm run build`, then `npx next start -p 3471`, open `/construction` → the gallery heading says "113 images", and every gallery tile and lightbox image loads from `cdn.sanity.io` with `auto=format` (DevTools, Network, Img) → AC-6, AC-8
- [x] On `/construction`, try every category pill and the Completed / In progress pills → the counts match today's (main branch before this change) and the order is the old file order → AC-6
- [x] Open `/design` → "66 designs"; "All" opens with a Home, Villa, Commercial, Religious mix (round robin); each category pill shows only its renders → AC-6
- [ ] In the Studio "Gallery order" list, drag a Villas render above another Villas render and publish → after the refresh, `/design` swaps those two inside the Villas group only, and the round robin stays → AC-6
- [x] On both galleries, renders with a watermark (for example 03-007) are scaled from the opposite corner so no ABIS mark shows, on the tile and on hover → AC-6 (watermark)
- [x] Open a tile → the lightbox shows the whole photo (contained, centred) from `cdn.sanity.io`; arrows, swipe and Esc still work; a photo under 1000px wide is not stretched → AC-8
- [x] `/design` hero is the dusk render from `designHero` in Site settings, eager and high priority, with no watermark in frame → AC-8
- [x] `/construction` featured cards (The Grand Villa large, three small) and the "More projects" cards on `/projects/masjid-e-bilal` load their covers from `cdn.sanity.io` → AC-8
- [ ] Unpublish a flagship cover (for example 12-052) in a test → its card shows an empty grey frame, the page still renders; publish it again → AC-11 (no invented value)
- [ ] Lighthouse mobile on `/design` and `/construction` → CLS below 0.1 (tile and card boxes sized from the asset metadata) → AC-8

## Commands
- [x] Parity script (read only; see task 12 report): Sanity `projects` order equals `galleryImages`, `toDesignGallery(design)` equals `designImages` in id and tag, per photo category, watermark, location and status match, the 4 flagship covers are published → AC-6

## Acceptance-criteria coverage
- AC-1 · Studio loads bare and noindex; build lists the route
- AC-4 · alt required, read only legacy ID, conditional watermark, drag order, singleton lock, settings field rules
- AC-9 · delete of a referenced photo refused
- AC-11 · required settings fields; build fails on a missing env var
- AC-G2 · interiors gallery order set by drag in the list (page independence checked after task 8)
- AC-G3 · duplicate photo, missing room, empty list all blocked
- AC-G4 · Show on has two optional choices
- AC-G6 · photo in the interiors gallery can't be deleted
- AC-5 · /interiors and the CTA render from Sanity and match today (task 8)
- AC-8 · interiors images from cdn.sanity.io at the sizes width, with blur and hotspot (task 8; other pages in tasks 12 and 14)
- AC-G1 · gallery photos, order and rooms from the list (task 6 data, task 8 render)
- AC-G5 · room pills from the list in the fixed order
- AC-3 · signature required (401 missing, wrong or non JSON), valid call refreshes the `sanity` tag, webhook filter (task 9)
- AC-2 · settings edit live within 60s after publish (task 9, once the webhook is set up after deploy)
- AC-10 · rerun makes no duplicates for all 125 photos and 137 images (task 11)
- AC-6 · gallery data and order in Sanity match today (task 11); the page render is task 12
- AC-6 · /construction and /design render from Sanity with the same photos, filters, watermark handling and order (task 12)
- AC-8 · /construction and /design galleries, lightbox, design hero and featured card covers from cdn.sanity.io (task 12; /projects/[slug] galleries, showcase and pairs in task 14)
- Not yet covered (later tasks): AC-7, AC-12, AC-13
