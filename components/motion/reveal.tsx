"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Fade + rise children marked `.reveal-item` when this block scrolls into view (DESIGN §10).
 * Content is visible in the server HTML; the hidden state is applied only once JS runs, and
 * never under reduced motion. Stagger with `style={{ "--i": n }}` on each item.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.dataset.reveal = "armed";
    // Fires when 10% of the block is in view (a little above the bottom edge). A block taller
    // than ~10 screens could never reach 10%, so any real overlap with the viewport also counts.
    const io = new IntersectionObserver(
      ([entry]) => {
        const tall = entry.boundingClientRect.height * 0.1 > (entry.rootBounds?.height ?? Infinity);
        if (entry.intersectionRatio >= 0.1 || (tall && entry.isIntersecting)) {
          el.dataset.reveal = "shown";
          io.disconnect();
        }
      },
      { threshold: [0, 0.1], rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
