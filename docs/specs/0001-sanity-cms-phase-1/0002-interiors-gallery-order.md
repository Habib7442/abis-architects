# 0002. Interiors gallery order: its own list on the Interiors page

**Date**: 2026-12-04

## Summary

A photo in Sanity can hold only one drag order, but `/interiors` and `/construction` share 8 photos and show them in different orders. So the interiors gallery gets its own ordered list on the `interiorsPage` document. Editors drag entries in that list, and each entry also carries its room tag. The "Interiors gallery" option leaves a photo's Show on checkboxes, so the list becomes the only thing that decides what appears on `/interiors` and in what order. Both pages keep exactly today's order.

## Context

- The sort plugin `@sanity/orderable-document-list` (v3.0.0) stores one fixed field, `orderRank`, per document. Its field name can't be changed, so one photo has one position in every list that sorts by it.
- Today `/construction` shows its photos in file order, and `/interiors` shows a hand mixed list of 20 photos (`tagged` in `lib/content/interiors.ts`) that alternates rooms. Eight photos are in both: `33-001`, `33-002`, `33-003`, `19-082`, `19-083`, `19-084`, `19-085`, `17-081`. Their order differs between the two pages (for example, `33-002` comes first on `/interiors` but after `33-001` on `/construction`), so no single order reproduces both.
- Spec 0001 asks for parity on both pages (AC-5, AC-6) and for one shared drag order. Those two can't both hold for these 8 photos, so this decision settles it. No Sanity schema is written yet, so nothing has to be redone.

## Options considered

### Option 1: Own ordered list on `interiorsPage` (chosen)
`interiorsPage.gallery[]` is an array of `{photo (strong ref), room}` entries. Sanity arrays can be dragged into order without a plugin.
- **Pros**: both pages keep today's exact order; editors control the interiors mix directly; strong references block deleting a listed photo (AC-9 already covers the Interiors page); membership and order sit in one place.
- **Cons**: adding an interiors photo is a second step (upload the photo, then add it to the list); the interiors order is no longer the shared photo order.

### Option 2: One shared order, interiors follows `/construction`
- **Pros**: simplest; one order everywhere.
- **Cons**: the 8 shared photos move on `/interiors`, so its hand mixed rooms clump together (Halls `19-082` to `19-085` in a row). AC-5 parity breaks.

### Option 3: One shared order, seeded from `/interiors`
- **Pros**: `/interiors` keeps parity.
- **Cons**: the same 8 photos move on `/construction` (AC-6 breaks), and future drags on one page silently reorder the other.

### Option 4: Order computed in code (round robin by room, like `/design`)
- **Pros**: no new field; the mix stays balanced automatically.
- **Cons**: today's order is hand mixed, not a strict round robin, so parity breaks; editors lose control of the mix; within a room the shared order conflict remains (`33-002` vs `33-001` in Bedrooms).

**Rationale**: only Option 1 keeps both pages exactly as they are, which is the point of the move (the visitor should not notice). The extra step for editors is small and visible in the Studio, while Options 2 and 3 create an invisible coupling where dragging on one page changes another. Putting the room on the list entry keeps a page specific tag off the shared photo. Removing "Interiors gallery" from Show on means the list is the only source, so the two can never disagree.

## Requirements

**User stories**:
- As an ABIS staff editor, I want to drag the interiors photos into order on the Interiors page, so that I can arrange that gallery without changing the Projects or Design galleries.
- As a visitor, I want `/interiors` and `/construction` to look exactly as they do today.

**Acceptance criteria** (these refine spec 0001; where they differ, these win):
- **AC-G1**: `/interiors` shows exactly the photos in `interiorsPage.gallery`, in the list's order, each filtered by the entry's `room`. After migration, the order and rooms match today's `tagged` list (20 photos).
- **AC-G2**: Reordering, adding or removing an interiors gallery entry and publishing changes `/interiors` only. `/construction` and `/design` are unchanged, and reordering photos in the shared photo order does not change `/interiors`.
- **AC-G3**: In the Studio, the interiors gallery list can't be published with the same photo twice, with an entry missing its room, or with no entries.
- **AC-G4**: A photo's Show on has only two choices, Projects gallery and Design gallery, and may be left empty. A photo with an empty Show on appears only where something references it.
- **AC-G5**: The room filter pills come from the rooms in the list: the fixed order in code (Living rooms, Bedrooms, Kitchens, Offices, Ceilings, Halls), each shown only when at least 1 entry has that room. "Puja rooms" is never a pill and shows under All only.
- **AC-G6**: A photo used in the interiors gallery can't be deleted in the Studio (strong reference).

## Decision

**Chosen option**: Option 1: an ordered `gallery[]` list of `{photo, room}` on the `interiorsPage` singleton.

The interiors gallery's membership, order and room tags all live in that list. The photo's `orderRank` keeps ordering only the Projects and Design galleries.

**Implementation skills**: `sanity-best-practices` (`sanity-io/agent-toolkit`, `.claude/skills/sanity-best-practices/`)

## Feature design

**Data model changes** (against spec 0001's sketch):

`interiorsPage` (singleton) gains:
- `gallery[]` (required, at least 1 entry, unique by photo): each entry is an object `interiorsGalleryItem`:
  - `photo` (strong ref to `photo`, required)
  - `room` (required: Living rooms · Bedrooms · Kitchens · Offices · Ceilings · Halls · Puja rooms)
  - Studio preview: the photo's image as media, the room as title, the photo's `legacyId` as subtitle.

`photo` changes:
- `showOn[]`: choices are Projects gallery · Design gallery only. **Optional** (empty allowed).
- `room`: **removed** (it now lives on the gallery entry).
- `orderRank`: unchanged; it orders the Projects and Design galleries only.

**Read functions**:
| Function | Change |
|---|---|
| `getInteriorsPage()` | also returns `gallery`: entries in array order, each the photo mapped to today's `ProjectImage` shape plus `tag` (the room), so the result matches today's `InteriorImage[]` |
| `getPhotos(showOn)` | `showOn` is `"projects"` or `"design"` only |

GROQ for the gallery (inside the `interiorsPage` query): `"gallery": gallery[defined(photo->_id)]{ room, "photo": photo->{ ...the standard photo projection } }`. The `defined(...)` filter drops an entry whose photo isn't published, so the page never renders an empty tile.

**Studio structure**:
- The Interiors page singleton shows the Spaces cards and the gallery list; the list is dragged in place, and its reference input can create a new photo inline.
- The orderable photo list is titled "Gallery order (Projects and Design)" and filtered to `count(showOn) > 0`. A plain "All photos" list sits beside it for finding and creating library only photos. (Runner up: one orderable list of every photo; rejected because dragging a library only photo there would do nothing visible and confuse editors.)

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| `/interiors` gallery render | which photos, in what order | `interiorsPage.gallery[]` array order |
| `/interiors` gallery render | each tile's room filter | `gallery[].room` |
| `/interiors` gallery render | the pill list | the fixed filter order in code, kept when at least 1 entry has that room (Puja rooms never a pill) |
| `/interiors` gallery render | image, alt, dimensions, blur, crop | the referenced `photo`, as in spec 0001 |
| `/construction`, `/design` render | order | `photo.orderRank` (unchanged) |
| Migration | the list entries, order and rooms | today's `tagged` array in `lib/content/interiors.ts`, in order |
| Migration | each photo's `showOn` | derived from today's data: Projects gallery if the photo is in the `/construction` gallery, Design gallery if in the `/design` gallery, otherwise empty |
| Webhook | refresh on list edits | `interiorsPage` is already in the webhook filter; tag `sanity` |

**Key invariants**:
- A photo appears at most once in `interiorsPage.gallery`.
- Every gallery entry has a room.
- Nothing outside `interiorsPage.gallery` puts a photo on `/interiors` (the Spaces cards are separate and unchanged).
- `orderRank` never affects `/interiors`.

**Security model**: unchanged from spec 0001 (public dataset, Editor role for staff, strong references block deletes).

**Critical test scenarios**:
- Parity: after migration, `/interiors` shows the 20 photos in today's order with today's pills, at 390px and 1440px; verifies **AC-G1**, **AC-G5**.
- Independence: drag `33-002` below `33-001` in the interiors list and publish; `/interiors` changes within 60 seconds and `/construction` does not. Then reorder those two in "Gallery order" and confirm `/interiors` stays put; verifies **AC-G2**.
- Validation: add `33-002` to the list twice, or an entry with no room, and the Studio blocks publishing; verifies **AC-G3**.
- Show on: an interiors only photo (`s20-09`) saves with an empty Show on and appears on `/interiors` only; verifies **AC-G4**.
- Delete: try to delete `s22-21` and the Studio refuses; verifies **AC-G6**.

## Build plan

These replace the matching parts of spec 0001's slice 1 (tasks 5, 6, 7, 8) and slice 2 (task 11). Build approach: Tracer Bullet, as in spec 0001.

1. In slice 1 task 5, write `photo` with the two choice, optional `showOn` and no `room`; write `interiorsPage` with `spaces[]` and `gallery[]` (`interiorsGalleryItem`, unique photo, room required, min 1); set up the two photo lists in the Studio structure. Satisfies **AC-G3**, **AC-G4**, **AC-G6**.
2. In slice 1 task 6, the migration writes `interiorsPage.gallery` from `tagged` (order and rooms), and sets each migrated photo's `showOn` from today's data (empty for the 12 `s` photos). Satisfies **AC-G1**, **AC-G4**.
3. In slice 1 task 7, `getInteriorsPage()` returns the gallery in today's `InteriorImage` shape; `getPhotos()` accepts only `"projects"` and `"design"`. Satisfies **AC-G1**.
4. In slice 1 task 8, `/interiors` passes the gallery and the pill list (computed on the server from the entries' rooms) to `interiors-gallery.tsx` as props. Satisfies **AC-G1**, **AC-G5**.
5. In slice 1 task 10, add the Independence and Validation checks to the slice 1 checks. Satisfies **AC-G2**, **AC-G3**.
6. In slice 2 task 11, the migration seeds `orderRank` from file order for every photo; the interiors list is not touched. Satisfies **AC-G2**.

## Consequences

**Positive**:
- Both pages keep their exact current order; the move stays invisible to visitors.
- Editors arrange `/interiors` directly, with no effect on other pages.
- The photo document gets simpler (no conditional room field).

**Negative / tradeoffs**:
- Adding a photo to `/interiors` is a separate step from uploading it; an editor who only uploads won't see it on the page.
- A photo can now be in the library with no Show on and no reference, which is harder to notice than a photo on a page.
- Two different ordering methods to explain to staff: drag the list on the Interiors page, and drag "Gallery order" for Projects and Design.

**Neutral**:
- If a photo is used in both `/interiors` and `/construction`, its alt text and crop are still shared (one photo document).

## Follow-up

- [ ] When staff training notes are written, explain the two ordering places (Interiors page list vs "Gallery order").
