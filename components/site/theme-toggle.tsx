"use client";

import { useLayoutEffect } from "react";
import { applyThemeMode } from "@/lib/theme";

/**
 * Re-applies the (always dark) mode once on mount. The <head> script sets it before paint; in
 * development, React's Strict Mode remount resets <html> attributes, so this puts it back.
 * The toggle button and menu switch were removed (prompts/016).
 */
export function ThemeSync() {
  useLayoutEffect(() => applyThemeMode(), []);
  return null;
}
