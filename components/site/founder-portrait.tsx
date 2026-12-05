import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { CSSProperties } from "react";
import { Camera } from "lucide-react";
import type { Person } from "@/lib/site";
import { getSite } from "@/sanity/lib/queries";
import { cn } from "@/lib/utils";

/** A 3:4 portrait, or a marked placeholder until ABIS supplies the photo. */
function PortraitPhoto({ person, sizes, siteName }: { person: Person; sizes: string; siteName: string }) {
  const hasPhoto = existsSync(path.join(process.cwd(), "public", person.photo));
  if (hasPhoto) {
    return (
      // Portraits are transparent cut-outs, so the frame supplies a cool backdrop.
      // Dark mode: a faint radial glow behind the figure and a soft fade at the bottom, so the
      // cut-out's pale edge pixels blend into the panel instead of reading as a halo.
      <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-concrete-tint">
        <div
          aria-hidden
          className="absolute inset-0 hidden bg-[radial-gradient(ellipse_60%_55%_at_50%_42%,rgb(255_255_255/0.04),transparent_70%)] dark:block"
        />
        <Image
          src={person.photo}
          alt={`Portrait of ${person.name}, ${person.role} of ${siteName}`}
          fill
          sizes={sizes}
          className="object-cover object-top dark:mask-[linear-gradient(to_bottom,black_82%,transparent_100%)]"
        />
      </div>
    );
  }
  return (
    // PLACEHOLDER (AGENTS.md §8): visibly marked until the real photo is in /public
    <div className="flex aspect-[3/4] flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-slate/40 bg-card text-slate">
      <Camera aria-hidden strokeWidth={1.5} className="size-8" />
      <span className="text-base font-medium">Portrait photo</span>
    </div>
  );
}

/**
 * Home page "About ABIS" portrait: Biswajit Das on a dark 4:5 panel (warm gold glow and a faint
 * blueprint grid behind him), anchored to the bottom at 95% of the panel's height, with a glass
 * name card (same style as the hero card) over the panel's bottom-left corner.
 * Shows Biswajit, not Abhijit: Abhijit is already in the hero, so he isn't shown twice.
 * TODO(content): confirm with ABIS that the name matches this photo.
 */
export async function FounderPortrait({ className, style }: { className?: string; style?: CSSProperties }) {
  const site = await getSite();
  const person = site.coFounder;
  return (
    <figure className={cn("relative mb-6 lg:mb-0", className)} style={style}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-[#121416]">
        {/* Faint blueprint grid (4%) */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-size-[40px_40px]"
        />
        {/* Warm gold glow behind his head and shoulders */}
        <div
          aria-hidden
          className="absolute top-[32%] left-1/2 aspect-square w-[95%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(207_165_72/0.12),transparent)]"
        />
        {/* The person: bottom-anchored, 95% tall, centred (head ~8% below the top). The 2px dark
            drop-shadow hides the cut-out's pale edge pixels; the bottom 12% fades into the panel. */}
        <div className="absolute inset-x-0 bottom-0 h-[95%]">
          <Image
            src={person.photo}
            alt={`Portrait of ${person.name}, ${person.role} of ${site.name}`}
            fill
            sizes="(min-width: 1080px) 40vw, 100vw"
            className="object-contain object-bottom drop-shadow-[0_0_2px_#000] mask-[linear-gradient(to_bottom,black_88%,transparent_100%)]"
          />
        </div>
      </div>
      <figcaption className="absolute -bottom-6 left-4 rounded-sm border border-[rgb(207_165_72/0.35)] bg-[rgb(12_13_13/0.75)] px-3.5 py-2.5 shadow-[0_8px_24px_rgb(0_0_0/0.5)] backdrop-blur-[14px] lg:left-6">
        <span className="flex items-center gap-2 font-sub text-sm leading-tight text-white">
          <span aria-hidden className="h-px w-4 bg-gold" />
          Ar. {person.name}
        </span>
        <span className="mt-1 block pl-6 text-xs leading-tight text-[#d4d8dc]">{person.role} · NIT Trichy</span>
      </figcaption>
    </figure>
  );
}

/**
 * The two founders (brothers): same size, side by side, top-aligned, each with a white name
 * card overlapping the photo's bottom-left corner.
 */
export async function FoundersPair({ className, style }: { className?: string; style?: CSSProperties }) {
  const site = await getSite();
  const people = [site.founder, site.coFounder];
  return (
    <div className={cn("grid grid-cols-2 items-start gap-3 pb-8 sm:gap-5", className)} style={style}>
      {people.map((person) => (
        <figure key={person.photo} className="relative">
          <PortraitPhoto person={person} sizes="(min-width: 1080px) 25vw, 50vw" siteName={site.name} />
          <figcaption className="absolute -bottom-8 left-2 max-w-[calc(100%-16px)] rounded-sm border border-line bg-card px-3 py-2.5 shadow-[0_24px_60px_rgb(12_13_13/0.12)] sm:left-4 sm:px-4 sm:py-3">
            <span className="block type-h3 text-sm text-ink sm:text-base">
              {person.name}
            </span>
            <span className="mt-0.5 block text-base leading-snug text-slate">{person.role}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
