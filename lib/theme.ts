/**
 * Page mode on <html data-mode> (prompts/016): always dark, no toggle.
 * `data-theme` is a different thing: the per-section dark band switch (DESIGN §14).
 * The light tokens stay in app/globals.css, so light mode can return later if wanted.
 */
export type ThemeMode = "light" | "dark";

/** Put the mode on <html>. Used after React's dev remount clears the attribute. */
export function applyThemeMode(mode: ThemeMode = "dark") {
  document.documentElement.setAttribute("data-mode", mode);
}
