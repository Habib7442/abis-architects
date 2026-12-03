import localFont from "next/font/local";
import { Poppins } from "next/font/google";

/**
 * The only three fonts on the site (prompts/014). Each sets a private next/font variable;
 * app/globals.css maps them to the Tailwind tokens --font-display, --font-sub and --font-body.
 *
 * - Conthrax SemiBold (display): hero, H1, H2, big stat numbers, footer wordmark. Short text only.
 * - Eurostile BQ (sub): H3 / card titles, nav, buttons, chips, eyebrows, labels.
 * - Poppins (body): everything else.
 *
 * next/font generates a size-adjusted Arial fallback for the local fonts and a size-adjusted
 * fallback for Poppins, so text barely moves when the real fonts arrive.
 */

/** Conthrax SemiBold. One weight (600), no italic. */
export const conthrax = localFont({
  src: [{ path: "../app/fonts/Conthrax-SemiBold.woff2", weight: "600", style: "normal" }],
  variable: "--font-conthrax",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

/**
 * Eurostile BQ. The client supplied one file, Bold Extended. Its OS/2 table says 500, but it is
 * the Bold cut, so it is mapped to 700. Add more weights here as more files arrive.
 * It has no ₹ glyph: keep prices out of Eurostile (they would fall back to Arial).
 */
export const eurostile = localFont({
  src: [{ path: "../app/fonts/EurostileBQ-BoldExtended.woff2", weight: "700", style: "normal" }],
  variable: "--font-eurostile",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
  // No `fallback` here on purpose: with Turbopack, passing one drops the size-adjusted
  // "Poppins Fallback" face (checked in the built CSS). system-ui, sans-serif come after it
  // in --font-body (app/globals.css) instead.
  adjustFontFallback: true,
});

/** Class names that set all three variables; put on <html>. */
export const fontVariables = [conthrax.variable, eurostile.variable, poppins.variable].join(" ");
