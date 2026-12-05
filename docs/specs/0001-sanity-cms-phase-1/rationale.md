# 0001. Sanity CMS phase 1: decision record

## Context

- Every piece of content is in code: contact details and the rating in `lib/site.ts` (imported by 32 files), and about 150 photos with alt text, categories and watermark corners in `lib/projects.ts`, `lib/project-images.generated.ts` and `lib/content/*`. The images sit in `/public` (about 33MB).
- Changing a phone number or adding a project photo therefore needs a developer and a deploy. AGENTS.md §6 says the ABIS team must be able to edit content without one, and §9 names Sanity as the content store.
- The app runs Next.js 16.4.6 with `cacheComponents` on, so data must come from `'use cache'` functions or sit inside Suspense. Mobile visitors on 4G mean the CMS must add no client JavaScript and no runtime cost to public pages.
- The installed `sanity-best-practices` skill recommends a standalone Studio and `defineLive` by default.

## Options considered

### Option 1: Embedded Studio, `'use cache'` + webhook `revalidateTag` (chosen)
Studio at `/studio` in the same app; content fetched in cached server functions tagged by type; a signed webhook refreshes the tag on publish.
- **Pros**: one deploy and one URL for editors; public pages stay fully static with zero CMS JavaScript; matches the Next 16 docs' advice for CMS content under Cache Components; no read token needed.
- **Cons**: slower builds; Studio updates need a bump and a deploy; route groups needed to keep the site chrome out of the Studio.

### Option 2: Standalone Studio (`studio/` app, `sanity deploy`), same fetching
- **Pros**: the skill's recommendation; fast `sanity dev`, auto updates, TypeGen watch.
- **Cons**: a second app and URL for staff to remember; you asked for the Studio inside the site.

### Option 3: `defineLive` (Live Content API)
- **Pros**: the skill's default; instant updates and Visual Editing.
- **Cons**: adds `<SanityLive />` client code to every page (a cost on mid range Android over 4G); needs a read token; Visual Editing is not in scope.

### Option 4: Time based revalidation only
- **Pros**: simplest, no webhook.
- **Cons**: edits appear only after the timer; regular refetches even when nothing changed.

## Rationale

- Embedded over standalone: your explicit choice, and a single site with a few editors gains little from a second app. The cost (build time, manual upgrades) is real but bounded, and the Follow-up gives a fallback to standalone if `NextStudio` fails with `cacheComponents`.
- Webhook over `defineLive`: the Next 16 revalidating guide recommends `cacheTag` + `cacheLife('max')` + a webhook that calls `revalidateTag` for CMS content. It keeps public pages static with no added client code, which matters more here than instant preview. `revalidateTag(tag, 'max')` works in a route handler; `updateTag` does not.
- `useCdn: false`: every fetch is already cached by Next, so the API is hit only on build and on revalidation, and the webhook can fire before the Sanity CDN updates.
- Upsert by `legacyId` instead of fixed `_id`s follows the skill's rule (let Sanity generate ids; fixed ids only for singletons) while keeping the migration safe to re-run.
- `sanity exec --with-user-token` avoids minting a write token at all, in line with the skill's caution on tokens.
- Page images as plain image fields on settings, and Spaces cards as strong references, so nothing a page depends on can be deleted by accident (your "block deleting a used photo" answer).
- `getSite()` returns today's `site` shape and figures stay integers, so the 32 consumers and the "+" templates keep working with minimal change (cross check finding).
- One `sanity` tag instead of per type tags: every page reads settings, so finer tags would refresh the same pages anyway.
- The Studio compatibility spike runs before the route group move, so a failure costs nothing to undo.

### Cross check (same model, 2026-12-04)
Found 6 blockers and 7 smaller gaps in the first draft. All were fixed on your pick ("Apply the recommended fixes"): integer figures, `getSite()` adapter and content modules as functions, page images on settings, slice 1 migrating `10-044` and `19-082`, the home showcase as `showcaseCard`, the /design interleave kept in code, the `interiorsPage` singleton, the missing settings fields, the `kind` field, the 1.22 watermark scale, "Puja rooms" never a filter, project pairs kept on the project, galleries via props, route and not-found details, image config, a single tag, delete and unpublish webhooks, runtime refresh failures, and the spike before the route move.

### Answers that shaped this spec
Studio at `/studio` · phase 1 = settings + photos + flagships · photo library + featured projects · all images in Sanity · webhook refresh · delete the lib copies after migration · "Show on" checkboxes · watermark corner field · location from a list · one shared drag order · D vs R pairs as their own type · alt required · room only for Interiors · Sanity image CDN · public dataset · re-runnable migration · you as admin, staff as editors · build fails if Sanity is down · delete blocked when referenced · rating edited by hand · delete `/public` photos after migration · thin slice first.

### Later refinement (2026-12-04)
The answers "one shared drag order" and "room only for Interiors" could not both keep parity: `/interiors` and `/construction` share 8 photos in different orders, and the sort plugin allows one `orderRank` per document. Resolved in [0002-interiors-gallery-order.md](0002-interiors-gallery-order.md): the shared order stays for the Projects and Design galleries, and the interiors gallery gets its own `{photo, room}` list on `interiorsPage`.
