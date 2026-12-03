/**
 * Page mode (prompts/016): the site is always dark. There is no theme toggle any more.
 * Imported by app/layout.tsx; the client re-apply lives in lib/theme.ts.
 */

/** Key the old toggle saved to. Kept only so old saved choices can be cleared. */
export const THEME_STORAGE_KEY = "abis-theme";

/**
 * Runs in <head> before first paint, so there is no flash. Kept dependency-free and ES5.
 * Clears any choice saved by the old toggle, so returning visitors aren't stuck in light mode.
 */
export const themeInitScript = `(function(){try{localStorage.removeItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})}catch(e){}document.documentElement.setAttribute("data-mode","dark")})()`;
