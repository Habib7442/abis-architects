# 013 — Dusk hero with the founder cut-out

**Status:** Approved (the user's brief is the plan), 3 Dec 2026. Same day, before this: the site opens in dark mode by default, and dark mode is pure `#000000` (no near-black greys).

## Brief
- Background: the "Modern Tropical House at Dusk" render, `object-cover`, centred, anchored to the bottom.
- Overlays in `#08090A`: left 75% → clear at 45% width; right 70% → clear at 60%; bottom 80% → clear over the bottom 25%.
- Founder cut-out bottom-right, ~90% of the hero height on desktop, no box, a very soft dark glow behind him.
- Headline and buttons on the left, vertically centred.
- Mobile: no left gradient, a top-to-bottom dark gradient instead; founder ~55% height bottom-right, text on top.
- Check at 390, 1280 and 1440.

## Decisions
- **Assets:** the PNG is converted to `public/hero/hero-dusk.webp` (1672×941, 160 KB). The founder uses the existing transparent cut-out `public/team/founder.webp` via `site.founder.photo` instead of a duplicate `public/hero/founder.png`.
- **Always dark:** the hero has `data-theme="dark"` and looks the same in both page modes. The day/night crossfade (prompts/005) and its CSS and tokens are removed. `hero-desktop.webp` and `hero-dark.webp` are now unused but kept on disk.
- **Header:** on `/`, while it's not scrolled, the header gets `data-theme="dark"` so the nav reads on the dark photo in light mode too.
- **Glow:** a `drop-shadow` filter (static, not animated) follows the cut-out's outline. A blurred box would show as a box.
- **Breakpoint:** the desktop layout starts at `lg` (1024px). Below that, the mobile layout applies.
- **Founder width:** capped at 44vw on desktop so he never runs into the text column (max 600px or 50%).
- **Mobile layout:** the text reserves `55svh` at the bottom for the founder. On short phones the hero can be a little taller than the screen.
- **Bottom seam:** the existing solid fade into the next section's colour is kept under the 80% gradient, so the photo meets the page without a line.
- **Buttons:** white pill (estimate) + outlined white pill (projects), as on other dark bands.
- **Rotating phrase:** gains `align="start"` so shorter phrases sit left in the fixed-width box.

## Checks
lint, tsc, build; screenshots at 390×844, 1280×800 and 1440×900 in dark and light mode.
