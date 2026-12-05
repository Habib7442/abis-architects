# 0001. Sanity CMS phase 1: site settings, photos and flagship projects

**Date**: 2026-12-04
**Status**: Accepted

## Summary

This spec moves the contact details, rating figures and every project photo from code into Sanity, a hosted content editor. You and the ABIS staff can then change them from a private editor at `/studio` without a developer. When you press Publish, a signal tells the website to refresh, and the change goes live within about a minute. We build one thin slice first (settings plus the `/interiors` page, working end to end), then move the rest of the photos and the flagship projects, and only then delete the old copies in code.

## Structure

- [0002-interiors-gallery-order.md](0002-interiors-gallery-order.md): the `/interiors` gallery gets its own ordered list of `{photo, room}` on `interiorsPage`, because one shared `orderRank` can't give `/interiors` and `/construction` their different current orders. Its AC-G1 to AC-G6 refine AC-4, AC-5 and the photo model below.

## Requirements

**User stories**:
- As the site owner, I want to edit the phone, WhatsApp, address, hours and Google rating in one place so that every page shows the same, current details.
- As an ABIS staff editor, I want to upload a photo, write its alt text, tick which galleries it shows on and drag it into order, so that the galleries change without a developer.
- As a visitor, I want the pages to look and load exactly as they do today, so that the move is invisible to me.

**Acceptance criteria**:
- **AC-1**: `/studio` opens the Sanity Studio after a Sanity login. It has no site header, footer, mobile action bar, WhatsApp button or smooth scroll. It is `noindex`, and no nav, footer or sitemap links to it.
- **AC-2**: If you change any site settings field in the Studio and publish, every page that shows the value has it within 60 seconds. That includes client components such as the header and the contact form, and the JSON-LD. No redeploy is needed.
- **AC-3**: `POST /api/revalidate` returns 401 when the signature is missing or invalid, and refreshes nothing. With a valid signature it refreshes the `sanity` tag. Creating, updating, deleting or unpublishing any of the content types triggers it.
- **AC-4**: In the Studio, a photo cannot be published without alt text. Each interiors gallery entry needs a room (see [0002](0002-interiors-gallery-order.md)). Legacy ID is read only. Photos, projects, showcase cards and pairs are ordered by drag and drop.
- **AC-5**: `/interiors` renders entirely from Sanity: the hero, the five Spaces cards, the gallery (same 20 photos, same room filters, same order, from `interiorsPage.gallery`; see [0002](0002-interiors-gallery-order.md)) and the CTA image. At 390px and 1440px it looks the same as the current page.
- **AC-6**: The `/construction` and `/design` galleries render from Sanity, with the same photos, categories, filters and watermark handling as today. Their order matches today's: file order on `/construction`, and the round robin category interleave on `/design`, where drag order sets the order inside each category.
- **AC-7**: The flagship projects, the home projects showcase and the Design vs Reality pairs render from Sanity. The home page shows only the pairs with "Show on home" ticked, in their drag order. Each `/projects/[slug]` page shows the same render and built photos as today.
- **AC-8**: Every migrated image loads from `cdn.sanity.io`, with a width matched to `sizes`, `auto=format` (AVIF or WebP) and a blur placeholder. The image's crop and hotspot are applied. Width and height come from the asset metadata, so CLS (layout shift) stays below 0.1.
- **AC-9**: Deleting a photo used by a project, a pair, a showcase card, the Interiors page or a site settings image is blocked in the Studio.
- **AC-10**: Running the migration script twice leaves the same document and asset counts as running it once (no duplicates).
- **AC-11**: `npm run build` fails, with a message naming what is missing, when a Sanity env var is absent or Sanity is unreachable. It never builds pages with empty content. At runtime, a Sanity error during a background refresh keeps the last good page; it never shows an error page.
- **AC-12**: Drafts never appear on the live site. No token or secret ships in the client bundle; only the project ID and dataset are public.
- **AC-13**: After you confirm parity and give the go-ahead, the old content in `lib/` and the migrated `/public` photo folders are deleted. A grep finds no references to them, and lint, tsc and build all pass.

## Decision

**Chosen option**: Option 1: Sanity with an embedded Studio, `'use cache'` fetches tagged `sanity`, and a signed webhook that calls `revalidateTag`.

Content lives in a public Sanity dataset (`production`) and is read on the server through cached functions. Images are served by the Sanity image CDN through a custom `next/image` loader. A webhook refreshes the cache when content changes.

**Implementation skills**: `sanity-best-practices` (`sanity-io/agent-toolkit`, `.claude/skills/sanity-best-practices/`)

**Two departures from the skill, chosen on purpose** (the reasons are in rationale.md):
- The Studio is embedded at `/studio`, not a separate app. You asked for it inside the site, and a single deploy suits a single site.
- We use `'use cache'` with a webhook instead of `defineLive`. With `cacheComponents` on, Next.js recommends exactly this for CMS content, and it needs no read token or live connection on the visitor's phone.

**Settled in this spec** (change any of these when you review):
- The migration runs with `sanity exec --with-user-token`, which uses your own Sanity login, so no write token is minted. `SANITY_API_WRITE_TOKEN` in `.env.local` is only the fallback if that fails.
- The page images (the interiors hero, the design hero, the CTA background, the OG image) are plain image fields with alt text on `siteSettings`, uploaded once by the migration. They are not gallery photos, so they need no category or gallery.
- Credentials, architect licences, award names, `mainNav`, `siteUrl` and `estimateHref` stay in `lib/site.ts`. They are verified facts or code config, so a slip in the editor should not be able to change them.
- Only `public/projects`, `public/interiors`, `public/validation` and `og-image.jpg` are migrated. The other `/public` folders (`services`, `awards`, `team`, `brand`, `hero`, `badges`, `social`, `thumbnails`, `about`) stay as they are for now. That includes the founder photos, which stay as `/team` paths in code.
- One cache tag, `sanity`, covers everything. Every page reads the settings, so finer tags would refresh the same pages anyway.

## Feature design

**Data model sketch** (Sanity document types; Sanity generates every `_id` except the two singletons):

`siteSettings` (singleton, fixed `_id: "siteSettings"`; it can't be created again or deleted):
- Business: `name`, `shortName`, `legalName` (all required strings)
- Contact: `phone` and `whatsapp` (required; 10 digits starting 6 to 9, stored without +91), `email` (required), `responseTime` (string)
- Address: `address {street, city, region, postalCode, country}` (all required), `directionsUrl`, `mapEmbedUrl` (urls), `geo {latitude, longitude}` (optional)
- Hours: `hoursDisplay` (string), `hours {days[] (Monday … Sunday, full names), opens "HH:mm", closes "HH:mm"}` (same shape as today)
- Rating: `googleRating` (number from 1 to 5, one decimal), `googleReviewCount` (integer), `googleReviewsUrl` (url), `ratingUpdatedAt` (date, required)
- Figures (all integers; the "+" and other wording stay in code templates): `foundedYear`, `yearsExperience`, `designsDelivered`, `projectsBuilt`, `cityCount`
- People: `founder {name, role}`, `coFounder {name, role}` (their photos stay as `/team` paths in code)
- Socials: `socials {instagram, facebook, linkedin}` (urls, same keys as today), `youtubeChannel` (url)
- Page images, each `{image (hotspot), alt}` and required: `ogImage` (validated as 1200x630 or larger, cropped to 1.91:1 by the URL builder), `interiorsHero`, `designHero`, `ctaBackground`

`interiorsPage` (singleton, fixed `_id: "interiorsPage"`):
- `spaces[]`: exactly 5 entries, each `{title, photo (strong ref to photo)}`, in order. The card copy text stays in `lib/content/interiors.ts`, matched by title.
- `gallery[]`: the ordered interiors gallery, each entry `{photo (strong ref), room}`; unique photos, room required, at least 1 entry ([0002](0002-interiors-gallery-order.md)).

`photo`:
- `image` (image, hotspot on, required), `alt` (required, 10 to 200 chars)
- `kind` (required: render · site photo). It drives the "3D design" alt wording, the `/design` filter and whether watermark handling applies.
- `category` (required, one of: Homes · Villas · Commercial & Hotels · Religious & Institutional · Interiors)
- `location` (optional, a fixed list taken from the distinct values in today's data plus the 7 service cities, with "Other")
- `status` (optional: completed · under construction; empty for renders)
- `watermark` (optional: none · top left · top right · bottom left · bottom right; shown only when `kind` is render)
- `showOn[]` (optional, empty allowed: Projects gallery · Design gallery). The interiors gallery is not here; it is `interiorsPage.gallery` ([0002](0002-interiors-gallery-order.md)).
- `orderRank` (managed by `@sanity/orderable-document-list`; orders the Projects and Design galleries only)
- `legacyId` (string, read only, unique; e.g. `33-002`, `s22-21`)

`project` (flagship):
- `name`, `slug` (required, unique), `category`, `location`, `status` (as on photo)
- `services[]` (strings, optional), `description[]` (plain text paragraphs, at least 1)
- `photos[]` (strong refs to `photo`, at least 1), `estimateType` (required: villa · religious · institutional · hotel · home · commercial), `orderRank`
- `pair` (optional): `{design (ref photo), built (ref photo), builtLabel}`. This mirrors today's `pair` on each flagship; it is not the home pair type.

`showcaseCard` (the home projects showcase, from today's `lib/content/projects.ts`):
- `name`, `slug`, `category` (Homes · Commercial · Religious · Interiors), `location` (optional), `status` (optional)
- `photo` (strong ref to photo), `cropPosition`, `cropOrigin` (strings such as `"45% 50%"`, as today), `orderRank`

`designRealityPair` (the home Design vs Reality section):
- `name`, `location` (required)
- `render {image (hotspot), alt, watermark}`, `built {image (hotspot), alt}` (all required)
- `builtLabel` (string), `showOnHome` (boolean, default false), `orderRank`

**State transitions**: Sanity's own draft → published. The site reads `perspective: "published"` only.

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/revalidate` | POST | Sanity webhook body, header `sanity-webhook-signature` | `{revalidated: true}` | HMAC signature with `SANITY_REVALIDATE_SECRET` (`parseBody` from `next-sanity/webhook`) | 401 bad or missing signature · 500 missing secret |
| `/studio/[[...tool]]` | GET | none | Sanity Studio (client rendered) | Sanity login; roles from sanity.io/manage | none |

The webhook is filtered to `_type in ["siteSettings","interiorsPage","photo","project","showcaseCard","designRealityPair"]` and fires on create, update and delete (an unpublish counts as a delete of the published document).

Server read functions (in `sanity/lib/queries.ts`; each is `'use cache'` + `cacheLife('max')` + `cacheTag('sanity')`):
| Function | Returns |
|---|---|
| `getSite()` | the settings in **today's `site` object shape** (same keys and types), with `phoneHref`, `whatsappHref` and `phoneDisplay` derived, plus the code-only fields (credentials, licences, awards, founder photos) merged in from `lib/site.ts` |
| `getInteriorsPage()` | the 5 Spaces cards with their photos expanded, and the gallery in today's `InteriorImage` shape, in list order |
| `getPhotos(showOn)` | photos for the Projects or Design gallery, in `orderRank` order, mapped to today's `ProjectImage` shape |
| `getProjects()` / `getProject(slug)` | flagships with photos and pair expanded |
| `getShowcase()` | showcase cards in order |
| `getPairs({homeOnly})` | pairs in order |

Every image projection returns `asset->{_id, url, metadata{lqip, dimensions{width, height}}}` plus `crop`, `hotspot` and `alt`.

**Consumers that change shape** (the build plan covers each):
- **Server components that import `site`** (32 files): they call `await getSite()`. Because the shape is the same, only the access line changes.
- **Content modules that read `site` when they load** (`lib/content/about.ts`, `contact.ts`, `design.ts`, `estimate.ts`, `home.ts`, `interiors.ts`, `legal.ts`, `privacy.ts`, `terms.ts`): each becomes a function that takes the settings, for example `getContactContent(site)`. Pages call it after `getSite()`.
- **Pages with `export const metadata` that use settings**: these become `generateMetadata`.
- **Client components** (`header.tsx`, `contact-form.tsx`, `thumbnail-marquee.tsx`): they read settings from `SiteSettingsProvider` (`useSite()`), which `app/(site)/layout.tsx` fills from `getSite()`.
- **Client galleries that import image lists** (`components/interiors/interiors-gallery.tsx`, `components/design/design-gallery.tsx`, and the /construction gallery): they get their images as props from their server page.
- **Components that read image `src` strings** (lightbox, featured card, masonry gallery, what-we-build, projects showcase): they take the photo object and build URLs with `sanityImageUrl()`.

**Image URL builder** (`sanity/lib/image.ts`):
- `sanityImageUrl(image, {width, quality, aspect?})` returns `urlFor(image).width(width).quality(quality ?? 75).auto("format").fit(aspect ? "crop" : "max")`, plus `.height(round(width / aspect))` when an aspect is given. `@sanity/image-url` applies the stored crop rectangle and hotspot from the image object.
- `SanityImage` (client component) wraps `next/image` with `loader={({width, quality}) => sanityImageUrl(image, {width, quality})}`. It passes `width`/`height` from the metadata, `placeholder="blur"` with `blurDataURL = lqip`, and sets `object-position` from the hotspot (`x*100% y*100%`) when the image is used with `fill` + cover.
- `next.config.ts` adds `images.remotePatterns` for `cdn.sanity.io` (for the lightbox and any plain `<img>` URL). No global `loaderFile`: the `/public` images that stay still use the default optimizer.

**Routes and layouts**:
- `app/(site)/layout.tsx` takes today's `app/layout.tsx` (html, body, fonts, theme script, header, footer, sticky bar, Lenis, `SiteSettingsProvider`). `globals.css`, `fonts/`, `icon.png` and `apple-icon.png` stay at `app/` root, so they apply to both groups.
- `app/(studio)/layout.tsx` is a bare html and body, `lang="en"`, with no site chrome. Moving between `/studio` and the site causes a full page reload, which is expected.
- `app/(site)/not-found.tsx` serves `notFound()` inside the site layout. `app/global-not-found.tsx` (with the `globalNotFound` flag) handles unmatched URLs. It is self contained: it imports `globals.css` and the fonts itself, and shows a short message, a link home and the phone from `getSite()`.
- `/projects/[slug]`: `generateStaticParams` is async and returns every slug from `getProjects()` (Sanity always has at least one). A slug published after the deploy renders on its first visit and is cached from then on. An unknown slug calls `notFound()`.

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Any page render | phone, WhatsApp, email, address, hours, rating, figures, socials | `getSite()` (server) or `useSite()` (client) |
| Any page render | `phoneHref` `tel:+91XXXXXXXXXX`, `whatsappHref` `https://wa.me/91XXXXXXXXXX`, `phoneDisplay` `+91 XXXXX XXXXX` | derived in `getSite()` from `phone` and `whatsapp` |
| Copy with figures | "500+ designs", "Since 2014" | integers from settings; the "+" and the wording are in the content module templates |
| JSON-LD `LocalBusiness` | NAP, hours (full day names), `geo` (omitted when empty), `aggregateRating` | `getSite()` |
| JSON-LD `Person` | founder name and role, photo | name and role from settings; photo path from `lib/site.ts` |
| OG image | absolute URL, 1200x630, alt | `sanityImageUrl(ogImage, {width: 1200, aspect: 1200/630})`, alt from settings |
| Gallery tile | src URL per width | `SanityImage` loader |
| Gallery tile | intrinsic width and height | `asset.metadata.dimensions` |
| Gallery tile | blur placeholder | `asset.metadata.lqip` |
| Cropped image | focus point | `hotspot.x`, `hotspot.y` as %; centre when absent |
| Render tile | watermark push out (scale `WATERMARK_SCALE` 1.22 in galleries, 1.1 in cards, from the opposite corner) | `watermark` field; the scale constants and logic stay in code |
| Showcase card | framing | `cropPosition`, `cropOrigin` |
| Alt text wording "3D design of …" | whether a photo is a render | `kind` |
| Interiors gallery | photos, order, room per tile | `interiorsPage.gallery[]` ([0002](0002-interiors-gallery-order.md)) |
| Interiors filters | the filter list | the fixed filter order in code (Living rooms, Bedrooms, Kitchens, Offices, Ceilings, Halls), each shown only when at least 1 gallery entry has that room. "Puja rooms" is never a filter and shows under All only (as today). |
| Interiors "small image" treatment | contain over a blurred copy | `dimensions.width < 380` or `height < 285` (existing rule) |
| /design gallery order | round robin by tag | interleave logic stays in code; within a tag, `orderRank` |
| /design hover pill | Home · Villa · Commercial · Religious | mapped in code from `category` (existing map) |
| Interiors Spaces cards | card photo | `interiorsPage.spaces[].photo` |
| Interiors hero, design hero, CTA background | image + alt | `siteSettings` page image fields |
| Project page pair | design image, built image, label | `project.pair` |
| Home D vs R | pairs | `getPairs({homeOnly: true})` |
| Webhook | what to refresh | always the `sanity` tag |
| Migration | every field | today's `lib/site.ts`, `lib/projects.ts`, `lib/project-images.generated.ts`, `lib/content/interiors.ts`, `lib/content/design.ts`, `lib/content/home.ts`, `lib/content/projects.ts` |
| Migration | `orderRank` for each photo | file order (Projects and Design galleries) |
| Migration | interiors gallery entries | today's `tagged` list, in order, with its rooms |
| Migration | which document to update | the existing doc where `legacyId == id` (else create); singletons by fixed `_id` |

**Key invariants**:
- Exactly one `siteSettings` and one `interiorsPage` document. The Studio structure hides "create" and "delete" for both.
- `legacyId` is unique across photos (validated in the schema, and checked by the migration before writing).
- A photo referenced anywhere cannot be deleted (strong references; Sanity blocks it).
- Every image rendered on the site has alt text.
- The site never shows a draft, and never invents a missing value. A required settings field that is empty fails the build (AC-11).
- The read functions never throw into a page at runtime. If a background refresh fails, Next keeps serving the last cached result.

**Security model**:
- Dataset `production` is public: anyone can read the published content, which is the same content the website shows anyway. No lead or personal data goes into Sanity.
- Writing needs a Sanity login. You are Administrator; ABIS staff are Editor (they can publish, but cannot change members, tokens or CORS). Manage this at sanity.io/manage.
- `/api/revalidate` trusts only a valid HMAC signature, and can only refresh the cache; it never writes.
- Secrets stay on the server: `SANITY_REVALIDATE_SECRET` (Vercel + `.env.local`), and `SANITY_API_WRITE_TOKEN` only if the fallback is used (`.env.local` only, never Vercel, never committed).
- CORS origins with credentials: `http://localhost:3000` and the production URL (needed by the embedded Studio). Add them only after your go-ahead.

**Configuration required**:
- `NEXT_PUBLIC_SANITY_PROJECT_ID`: the project ID (public): `q1b2bzql` (project "ABIS Architects", created 2026-12-04)
- `NEXT_PUBLIC_SANITY_DATASET`: `production` (public)
- `SANITY_REVALIDATE_SECRET`: shared secret for the webhook signature (server only)
- `SANITY_API_WRITE_TOKEN`: only if `sanity exec --with-user-token` can't be used (`.env.local` only)
- API version is pinned in code: `2026-02-01`

**Critical test scenarios**:
- Happy path: edit the phone in the Studio, publish, reload `/contact` and the header within 60 seconds and see the new number in the link, the display text and the JSON-LD; verifies **AC-2**.
- Failure case: post to `/api/revalidate` with a wrong signature and get a 401 with nothing refreshed; verifies **AC-3**.
- Failure case: unpublish a gallery photo and confirm it leaves the gallery within 60 seconds; verifies **AC-3**, **AC-6**.
- Failure case: unset `NEXT_PUBLIC_SANITY_PROJECT_ID` and run the build, which fails naming the variable; verifies **AC-11**.
- Permission: try to delete a photo used in an Interiors Spaces card, and the Studio refuses; verifies **AC-9**.
- Idempotency: run the migration twice and compare document and asset counts; verifies **AC-10**.
- Parity: take screenshots of `/interiors`, `/design`, `/construction`, home and one `/projects/[slug]` at 390px and 1440px, before and after; verifies **AC-5**, **AC-6**, **AC-7**, **AC-8**.
- Figures: "500+ designs" renders once, not "500++"; verifies **AC-2**.

## Build plan

Build approach: **Tracer Bullet** (your pick: a thin slice that works end to end first, then thicken).

**Slice 1: the thread (settings + `/interiors`, end to end)**
1. With your go-ahead, create the Sanity project (you do this at sanity.io/manage and send the Project ID), add the CORS origins, and add the env vars to `.env.local` and Vercel. Satisfies **AC-12**.
2. Install `sanity`, `next-sanity`, `@sanity/image-url`, `@sanity/orderable-document-list`, `@sanity/vision`. Add `sanity.config.ts`, `sanity.cli.ts`, `sanity/env.ts` (which throws on a missing var, naming it) and `sanity/lib/client.ts` (`useCdn: false`, `perspective: "published"`). Satisfies **AC-11**, **AC-12**.
3. **Spike before any route moves:** mount `NextStudio` on a throwaway route and run `npm run build` and `npm run dev` with `cacheComponents` on. If it fails, stop and switch this spec to the standalone Studio fallback (see Follow-up) before going further. Satisfies **AC-1**.
4. Split the app into route groups with `git mv`: every current route goes into `app/(site)/` with today's layout, plus `app/(studio)/layout.tsx`, `app/(site)/not-found.tsx` and `app/global-not-found.tsx` (the `globalNotFound` flag). Mount the Studio at `app/(studio)/studio/[[...tool]]/page.tsx` with `robots: noindex`. Satisfies **AC-1**.
5. Add the `siteSettings`, `interiorsPage` and `photo` schemas, the Studio structure (singletons, the "Gallery order" and "All photos" lists) and the field rules (alt required, conditional watermark, read only legacy ID, the interiors gallery list rules from [0002](0002-interiors-gallery-order.md)). Satisfies **AC-4**, **AC-9**.
6. Write `scripts/sanity/migrate.ts` (run with `sanity exec --with-user-token`). It upserts settings, the page images (including `og-image.jpg` and `10-044`), the interiors photos and the `19-082` Spaces photo by `legacyId`, plus `interiorsPage`. It uploads images (Sanity dedupes by hash). Run it. Satisfies **AC-10**.
7. Add `getSite()`, `getInteriorsPage()`, `getPhotos()`, `SiteSettingsProvider`/`useSite()`, `sanityImageUrl()` and `SanityImage`, and add `remotePatterns` to `next.config.ts`. Then switch the consumers listed under "Consumers that change shape": the 32 `site` importers, the 9 content modules (into functions), the metadata exports (into `generateMetadata`) and the 3 client components. Satisfies **AC-2**, **AC-8**.
8. Switch `/interiors` (hero, Spaces cards, gallery via props, CTA image) and the site CTA background to Sanity. Satisfies **AC-5**.
9. Add `/api/revalidate` and, with your go-ahead, the Sanity webhook (6 types; create, update, delete). Satisfies **AC-2**, **AC-3**.
10. Checks: lint, tsc, build, parity screenshots, the webhook test. **Stop here and show you before slice 2.**

**Slice 2: all photos**
11. Extend the migration to every photo in `public/projects` and `public/validation` (with `kind`, `watermark` and `orderRank` from today's data), then run it. Satisfies **AC-10**.
12. Switch the `/construction` and `/design` galleries (images via props), the design hero, the lightbox and the featured card to Sanity. Satisfies **AC-6**, **AC-8**.

**Slice 3: flagships, showcase and pairs**
13. Add the `project`, `showcaseCard` and `designRealityPair` schemas and their migration, then run it. Satisfies **AC-4**, **AC-9**, **AC-10**.
14. Switch the flagship sections and `/projects/[slug]` (async `generateStaticParams`), the home projects showcase and the home Design vs Reality to Sanity. Satisfies **AC-7**.

**Slice 4: cleanup (only after you confirm parity and give the go-ahead)**
15. Delete the migrated data: `lib/projects.ts` data, `lib/project-images.generated.ts`, the photo lists in `lib/content/*`, the settings values in `lib/site.ts` (keeping credentials, licences, awards, founder photos, `mainNav`, `siteUrl`, `estimateHref`), the folders `public/projects`, `public/interiors` and `public/validation`, and `public/og-image.jpg`. Grep for leftovers, then run lint, tsc and build. Satisfies **AC-13**.

## Consequences

**Positive**:
- ABIS can change contact details, the rating and every gallery without a developer, and the change is live within a minute.
- About 33MB of images leaves the repo, and the image CDN serves exact widths in AVIF/WebP.
- One source of NAP (name, address, phone) for pages, JSON-LD and client components, as AGENTS.md §12 requires.
- `getSite()` keeps today's shape, so most components change by one line.

**Negative / tradeoffs**:
- The embedded Studio adds weight to `next build`, and every Studio upgrade needs a dependency bump plus a deploy.
- Every page now depends on Sanity at build time; an outage during a deploy fails the build (by your choice). The live site keeps serving the last good version.
- Any publish refreshes the whole site's cache (one tag). That is fine at this content size, but wasteful if the site grows large.
- The diff is large: 32 files, 9 content modules turned into functions, and every route moved into `app/(site)/` (with `git mv` to keep history).
- Interleave, watermark scale and filter order stay in code, so editors can't change those rules.

**Neutral**:
- New patterns to learn: GROQ queries, `'use cache'` tags, Studio structure.
- The page copy (headings, text) stays in `lib/content/*` until a later phase.

## Follow-up

- [ ] Sanity MCP server (mcp.sanity.io): not now, revisit when editing content from the agent would help.
- [ ] Add `sanity-best-practices` to the `## Agent skills` section of AGENTS.md (via `/sync`).
- [ ] Standalone Studio fallback, if the task 3 spike fails: a `studio/` app deployed to `<name>.sanity.studio`, no route groups; update this spec first.
- [ ] When `robots.ts` and `sitemap.ts` are built, disallow `/studio` and `/api`.
- [ ] Later phases: page copy, `/media` awards, founder photos, the remaining `/public` folders (`services`, `team`, `hero` and others), reviews, packages, the estimator config and city pages, per AGENTS.md §9.
- [ ] Clean copies of the watermarked renders in `public/services` (existing `TODO(content)` items).
- [ ] Office coordinates for `geo` (existing `TODO(content)`), now editable in settings.

## Rationale

See [rationale.md](rationale.md).

## Migration plan

**Strategy**: strangler (each page switches to Sanity one slice at a time; the old content stays until slice 4).
**Phases**:
1. Slice 1: settings + `/interiors` + the CTA image from Sanity; every other page reads settings from Sanity, while its photos still come from code.
2. Slice 2: all galleries from Sanity.
3. Slice 3: flagships, showcase and pairs from Sanity.
4. Slice 4: delete the old content in code and `/public` after your go-ahead.

**Rollback**: until slice 4, revert the commit for that slice; the old content in code is untouched. After slice 4, restore it from git history (the deleted files stay in history, so nothing is lost).

**Risks**:
- `NextStudio` may not work with `cacheComponents`. The task 3 spike catches this before any route moves.
- Alt text or locations could be mistyped during migration. They are copied from code, not retyped.
- Sanity free plan limits. This project is well within them, at about 150 images and 4 editors.
