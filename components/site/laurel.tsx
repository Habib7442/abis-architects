import type { SVGProps } from "react";

/** One leaf, pointing up from its base at 0,0. */
const LEAF = "M0 0C-2.2-2.4-2.2-5.4 0-7.6C2.2-5.4 2.2-2.4 0 0Z";

/** Leaves on the left branch: base point and angle (deg, negative leans outward). */
const LEAVES: [number, number, number][] = [
  [12.2, 34.6, -62],
  [9.1, 30.2, -52],
  [7.1, 25.2, -40],
  [6.2, 19.8, -28],
  [6.4, 14.4, -16],
  [7.4, 9.2, -4],
  [10.6, 31.4, 18],
  [8.4, 25.8, 26],
  [7.6, 20.2, 32],
  [7.8, 14.8, 38],
];

/**
 * Laurel wreath, thin line (about 1.5px at 36px tall), left and right branches meeting at the base.
 * Colour comes from `currentColor`. Decorative: hidden from screen readers.
 */
export function Laurel(props: SVGProps<SVGSVGElement>) {
  const branch = (
    <>
      <path d="M16 37C9 33.5 5.5 25 7.6 6" />
      {LEAVES.map(([x, y, r]) => (
        <path key={`${x}-${y}`} d={LEAF} transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
    </>
  );
  return (
    <svg
      viewBox="0 0 34 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...props}
    >
      {branch}
      <g transform="translate(34 0) scale(-1 1)">{branch}</g>
    </svg>
  );
}
