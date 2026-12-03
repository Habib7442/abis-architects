# 015 · /contact page

## Goal
Build `/contact` (header links to it; it 404s today): quick contact cards, office details + map,
a message form that opens WhatsApp, trust strip, social row, 3-question FAQ.

## Source
User brief, 3 Dec 2026. Dark theme; Conthrax headings, Eurostile labels/buttons, Poppins text.

## Decisions
- NAP, hours, email, socials, rating all come from `lib/site.ts` (never retyped).
- No dashes in copy: hours read "Monday to Saturday, 10:00 AM to 7:00 PM" (brief had en dashes).
- YouTube now has a link, so it shows in the social row (brief said hide until added).
- Form: same approach as /estimate (prompts/014). Browser validation, then a `wa.me` link with the
  details; no `/api/leads` exists yet. TODO: POST to the leads API once it exists.
- Shared form pieces (input styles, `Field`, phone check) move to `components/forms/fields.tsx`
  and `lib/validation.ts`; /estimate imports them too.
- Map: Google Maps keyless embed (`output=embed`), `loading="lazy"`, dark via CSS filter. It sits
  below the fold on mobile, so it never affects LCP.
- FAQ: native `<details>/<summary>` (keyboard and screen readers work without JS) + `FAQPage`
  JSON-LD. Business JSON-LD stays site-wide; it gains a `contactPoint`. The page adds a
  `ContactPage` node pointing at the business `@id` (no second LocalBusiness).
- Final CTA band is already hidden on `/contact` (SiteCta). Footer stays.
- Mobile order: header, cards (2x2 from 480px, stacked below), form, office + map, trust,
  social, FAQ.

## Files
- `lib/content/contact.ts`, `app/contact/page.tsx`, `components/contact/contact-form.tsx`
- `components/forms/fields.tsx`, `lib/validation.ts` (shared), `components/estimate/estimate-form.tsx`
- `lib/site.ts` (`mapEmbedUrl`), `components/site/local-business-jsonld.tsx` (`contactPoint`)

## Checks
lint, tsc, build; screenshots at 390, 768, 1440; form errors + WhatsApp URL; JSON-LD in source.
