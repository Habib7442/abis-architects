"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { Laurel } from "@/components/site/laurel";
import { Lightbox, type LightboxItem } from "@/components/site/lightbox";
import type { MediaAward } from "@/lib/media";

const item = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Award cards for /media: framed award photo on a dark panel with a soft gold glow, laurel + year
 * in the corner, then title, sub line and description. Hover: lift 4px, gold glow, image 1.03
 * (transform/opacity only). Click opens the shared Lightbox.
 */
export function AwardCards({ awards, startIndex = 0 }: { awards: MediaAward[]; startIndex?: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const items: LightboxItem[] = awards.map((a) => ({
    key: a.title,
    src: a.image.src,
    alt: a.image.alt,
    title: a.title,
    label: a.year,
    meta: a.sub,
  }));

  return (
    <>
      <ul className="grid gap-6 md:grid-cols-2 lg:gap-8">
        {awards.map((a, i) => (
          <li key={a.title} className="reveal-item" style={item(startIndex + i)}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`${a.title}: view the award photo`}
              className="group relative block w-full rounded-sm border border-white/10 bg-[#0e1012] text-left transition-transform duration-300 ease-arch hover:-translate-y-1 focus-visible:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              {/* Gold glow: its own layer, faded in by opacity */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-sm border border-gold/60 opacity-0 shadow-[0_0_24px_rgb(207_165_72/0.3)] transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
              />

              <span className="relative block overflow-hidden p-5 sm:p-7">
                <span
                  aria-hidden
                  className="absolute top-1/2 left-1/2 aspect-square w-[120%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(207_165_72/0.16),transparent)]"
                />
                <span className="relative mx-auto block aspect-[4/5] max-w-[440px] overflow-hidden rounded-sm">
                  <Image
                    src={a.image.src}
                    alt={a.image.alt}
                    fill
                    sizes="(min-width: 768px) 40vw, 90vw"
                    className="object-cover transition-transform duration-500 ease-arch group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </span>
                {/* Laurel + year, top-left */}
                <span className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-gold/40 bg-black/60 py-1 pr-3 pl-2 backdrop-blur-sm">
                  <Laurel className="h-[18px] w-4 text-gold" />
                  <span className="font-sub text-xs font-bold tracking-[0.08em] text-gold">{a.year}</span>
                </span>
              </span>

              <span className="relative block border-t border-white/10 px-5 pt-5 pb-6 sm:px-7 sm:pb-7">
                <span className="block font-sub text-lg leading-tight font-bold text-white">{a.title}</span>
                <span className="mt-1.5 block text-sm leading-snug text-[#a3a8a4]">{a.sub}</span>
                <span className="mt-3 block text-[15px] leading-relaxed text-[#c9ced3]">{a.description}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={open} onIndex={setOpen} noun="award" />
    </>
  );
}
