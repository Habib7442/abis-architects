"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { StatusBadge } from "@/components/projects/status-badge";
import { Lightbox, type LightboxItem } from "@/components/site/lightbox";
import { SanityImage } from "@/components/site/sanity-image";
import type { SanityPhoto } from "@/sanity/lib/queries";
import { cn } from "@/lib/utils";

const COPY = {
  title: "Currently building",
  lead: "Real sites, in progress right now.",
};

/**
 * Client horizontal snap row for "Currently building" (prompts/011).
 * Loads photos from Sanity CDN via SanityImage and opens the shared Lightbox.
 */
export function CurrentlyBuildingRow({
  photos,
  className,
  headingLevel = "h2",
}: {
  photos: SanityPhoto[];
  className?: string;
  headingLevel?: "h2" | "h3";
}) {
  const rowRef = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [open, setOpen] = useState<number | null>(null);
  const Heading = headingLevel;

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const update = () =>
      setEdge({ start: row.scrollLeft <= 2, end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 2 });
    update();
    row.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      row.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scroll = (dir: 1 | -1) => {
    const row = rowRef.current;
    const card = row?.querySelector("li");
    if (!row || !card) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: dir * (card.getBoundingClientRect().width + gap), behavior: reduced ? "auto" : "smooth" });
  };

  const items: LightboxItem[] = photos.map((img) => ({
    key: img.id,
    src: img.src,
    image: img.image,
    alt: img.alt,
    title: COPY.title,
    label: img.category,
    meta: img.location ?? undefined,
  }));

  const arrowBtn =
    "grid size-11 place-items-center rounded-full border border-line text-ink transition-[border-color,opacity] duration-300 ease-arch hover:border-ink disabled:pointer-events-none disabled:opacity-35 motion-reduce:transition-none";

  return (
    <div className={className}>
      <div className="flex items-end justify-between gap-6">
        <div>
          <Heading className="flex items-center gap-3 type-h3 text-[clamp(18px,1.6vw,22px)] text-ink">
            <span aria-hidden className="relative flex size-2.5">
              <span className="absolute inset-0 rounded-full bg-[#e0893a] opacity-60 motion-safe:animate-ping" />
              <span className="relative size-2.5 rounded-full bg-[#e0893a]" />
            </span>
            {COPY.title}
          </Heading>
          <p className="mt-2 text-base text-slate">{COPY.lead}</p>
        </div>
        <div className="hidden gap-2 md:flex">
          <button type="button" aria-label="Scroll back" disabled={edge.start} onClick={() => scroll(-1)} className={arrowBtn}>
            <ArrowLeft aria-hidden strokeWidth={1.5} className="size-5" />
          </button>
          <button type="button" aria-label="Scroll forward" disabled={edge.end} onClick={() => scroll(1)} className={arrowBtn}>
            <ArrowRight aria-hidden strokeWidth={1.5} className="size-5" />
          </button>
        </div>
      </div>

      <Reveal>
        <ul
          ref={rowRef}
          aria-label={COPY.title}
          className={cn(
            "scrollbar-none mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain lg:gap-5",
            "[--cards:1.2] md:[--cards:2.3] lg:[--cards:3.5]",
          )}
        >
          {photos.map((img, i) => (
            <li
              key={img.id}
              className="reveal-item shrink-0 snap-start basis-[calc((100%-(var(--cards)-1)*1rem)/var(--cards))] lg:basis-[calc((100%-(var(--cards)-1)*1.25rem)/var(--cards))]"
              style={{ "--i": i } as CSSProperties}
            >
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`Open photo: ${img.alt}`}
                onClick={() => setOpen(i)}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-sm bg-concrete-2"
              >
                <SanityImage
                  image={img.image}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 1024px) 340px, (min-width: 768px) 42vw, 82vw"
                  className="object-cover transition-transform duration-700 ease-arch group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <StatusBadge status="under-construction" className="absolute top-4 left-4" />
                {img.location && (
                  <>
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/80 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-5 text-left [text-shadow:0_1px_10px_rgb(0_0_0/0.5)]">
                      <span className="mt-1 block text-base text-white/85">{img.location}</span>
                    </span>
                  </>
                )}
              </button>
            </li>
          ))}
        </ul>
      </Reveal>

      <Lightbox items={items} index={open} onIndex={setOpen} noun="photo" />
    </div>
  );
}
