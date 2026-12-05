# Verify: Sanity CMS phase 1 · spec 0001 (with 0002) · updated 2026-12-05
_Steps derived from spec 0001 and 0002 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

Covers build plan task 5 (schemas and Studio structure). Steps for later tasks get appended as they land.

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

## Acceptance-criteria coverage
- AC-1 · Studio loads bare and noindex; build lists the route
- AC-4 · alt required, read only legacy ID, conditional watermark, drag order, singleton lock, settings field rules
- AC-9 · delete of a referenced photo refused
- AC-11 · required settings fields; build fails on a missing env var
- AC-G2 · interiors gallery order set by drag in the list (page independence checked after task 8)
- AC-G3 · duplicate photo, missing room, empty list all blocked
- AC-G4 · Show on has two optional choices
- AC-G6 · photo in the interiors gallery can't be deleted
- Not yet covered (later tasks): AC-2, AC-3, AC-5 to AC-8, AC-10, AC-12, AC-13, AC-G1, AC-G5
