# 014 · /estimate: free estimate enquiry (WhatsApp)

## Goal
Every "Get free estimate" CTA (`estimateHref = "/estimate"`) currently 404s. Build the page as a
5-step enquiry form that opens WhatsApp with the answers. No price calculation (no rates yet).

## Source
User brief, 3 Dec 2026 (layout, steps, copy, style). DESIGN.md tokens; dark theme like the site.

## Decisions
- Route stays `/estimate` (all CTAs use it). PRD's `/cost-calculator` Smart Estimator with rates,
  PDF and server-side lead capture is still to come; this page is the interim enquiry.
- No server code: there is no `/api/leads`, Supabase or Zod yet. Validation runs in the browser;
  the submission is a `wa.me` link the visitor sends themselves, so no data is stored.
  TODO: when the leads API exists, POST the same payload (server Zod + Turnstile + rate limit).
- "3–6 months" style ranges written as "3 to 6 months" (no en dashes in visible copy).
- Option cards are native radio inputs inside labels, so arrow keys / Space work and screen
  readers announce the group. Errors are announced via `aria-live`. On step change, focus moves
  to the step heading.
- Required: need, building type, location, start time, name, phone (10 digits, 6 to 9 first),
  consent. Optional: plot size, unit, floors, message.
- Final CTA band is already hidden on `/estimate` (`SiteCta` HideOnRoutes). Footer stays.

## Files
- `lib/content/estimate.ts`: all copy and options.
- `app/estimate/page.tsx`: server page, metadata, layout (intro / form / aside).
- `components/estimate/estimate-form.tsx`: client multi-step form + thank-you screen.

## Checks
lint, tsc, build; screenshots at 390 and 1440 (each step, an error state, thank-you).
