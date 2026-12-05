/** Small validation helpers shared by the schemas. */

/** Indian mobile number stored without +91: 10 digits starting 6 to 9 (AGENTS.md §13). */
export const INDIAN_MOBILE = /^[6-9]\d{9}$/;

/** 24 hour time, "HH:mm". */
export const TIME_24H = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Reads an image's pixel size from its asset reference (`image-<hash>-<w>x<h>-<ext>`), which the
 * Studio has before the asset document loads. Returns null when there is no asset yet.
 */
export function imageSize(value: unknown): { width: number; height: number } | null {
  const ref = (value as { asset?: { _ref?: string } } | undefined)?.asset?._ref;
  const match = ref?.match(/-(\d+)x(\d+)-[a-z0-9]+$/);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}
