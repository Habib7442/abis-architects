"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { Lightbox, type LightboxItem } from "@/components/site/lightbox";
import type { AwardMoment } from "@/lib/media";

const item = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Grid of ceremony & event photos on /media. Clicking any photo opens the shared Lightbox.
 */
export function EventGallery({ moments, startIndex = 0 }: { moments: AwardMoment[]; startIndex?: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const items: LightboxItem[] = moments.map((m) => ({
    key: m.src,
    src: m.src,
    alt: m.alt,
    title: m.title,
    label: m.year,
    meta: m.event,
  }));

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {moments.map((m, i) => (
          <li key={m.src} className="reveal-item" style={item(startIndex + i)}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`${m.title}: view photo`}
              className="group relative block w-full overflow-hidden rounded-sm border border-white/10 bg-[#0e1012] text-left transition-transform duration-300 ease-arch hover:-translate-y-1 focus-visible:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-10 rounded-sm border border-gold/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
              <span className="relative block aspect-[3/4] overflow-hidden">
                <Image
                  src={m.src}
                  alt={m.alt}
                  fill
                  sizes="(min-width: 1024px) 24vw, (min-width: 640px) 31vw, 46vw"
                  className="object-cover object-top transition-transform duration-500 ease-arch group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/85 via-black/35 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                  <span className="block font-sub text-xs font-bold text-gold uppercase">{m.event}</span>
                  <span className="mt-1 block text-sm leading-snug font-medium text-white">{m.title}</span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={open} onIndex={setOpen} noun="photo" />
    </>
  );
}
