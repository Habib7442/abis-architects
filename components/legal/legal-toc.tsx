"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type Item = { id: string; title: string };

/**
 * Legal page navigation. Desktop: sticky list with the section in view highlighted in gold
 * (IntersectionObserver). Mobile: a native "Jump to section" select.
 */
export function LegalToc({ items, label, jumpLabel }: { items: Item[]; label: string; jumpLabel: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    // A section is "active" once its heading passes the top third of the screen.
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [items]);

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden">
        <label htmlFor="legal-jump" className="font-sub text-xs font-bold tracking-[0.08em] text-gold uppercase">
          {jumpLabel}
        </label>
        <div className="relative mt-2">
          <select
            id="legal-jump"
            value={active}
            onChange={(e) => {
              setActive(e.target.value);
              document.getElementById(e.target.value)?.scrollIntoView({ behavior: "smooth", block: "start" });
              history.replaceState(null, "", `#${e.target.value}`);
            }}
            className="h-12 w-full cursor-pointer appearance-none rounded-sm border border-white/15 bg-[#0e1012] pr-10 pl-4 text-base text-white"
          >
            {items.map((i, n) => (
              <option key={i.id} value={i.id}>
                {n + 1}. {i.title}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden strokeWidth={1.5} className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-gold" />
        </div>
      </div>

      {/* Desktop */}
      <nav aria-label={label} className="sticky top-[calc(var(--header-h)+32px)] hidden lg:block">
        <p className="font-sub text-xs font-bold tracking-[0.08em] text-gold uppercase">{label}</p>
        <ol className="mt-4 border-l border-white/10">
          {items.map((i, n) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={active === i.id ? "location" : undefined}
                className={cn(
                  "-ml-px flex min-h-10 items-center gap-3 border-l py-1.5 pl-4 text-[15px] leading-snug transition-colors duration-200 motion-reduce:transition-none",
                  active === i.id ? "border-gold text-gold" : "border-transparent text-[#a3a8a4] hover:text-white",
                )}
              >
                <span className="w-5 shrink-0 tabular-nums">{n + 1}.</span>
                {i.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
