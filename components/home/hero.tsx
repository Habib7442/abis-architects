import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { HeroParallax } from "@/components/home/hero-parallax";
import { Reveal } from "@/components/motion/reveal";
import { Laurel } from "@/components/site/laurel";
import { MustVisit } from "@/components/site/must-visit";
import { buttonVariants } from "@/components/ui/button";
import { estimateHref } from "@/lib/site";
import { getSite, type Site } from "@/sanity/lib/queries";
import { cn } from "@/lib/utils";

const HERO_ALT = "A three-storey modern home at dusk with warm lit balconies, trees and a palm in the garden";

/** Stagger index for the text entrance (80ms apart, globals.css `.hero-item`). */
const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** Frosted dark glass: card, stat pills, secondary button. */
const glass = "border border-white/10 bg-black/40 backdrop-blur-[12px]";

/**
 * Home hero (prompts/015): calm, cinematic, always dark (data-theme="dark").
 *
 * - Background: dusk render (landscape on desktop at 70% x, portrait on mobile), dimmed (brightness .55, saturate .9), one slow Ken Burns
 *   zoom (1 → 1.06 over 20s). Left and bottom #08090A gradients, a faint 80px blueprint grid
 *   on the left that fades out toward the centre.
 * - Founder: soft gold radial glow behind him, a glass name card by
 *   his elbow (desktop). Desktop: absolute, bottom-right, above the bottom strip. Mobile: in
 *   flow under the text (45svh), so he never covers the text or the strip.
 * - Text: eyebrow, two-line heading (gold light sweep once over "Becomes Reality"), short
 *   line, buttons, glass stat pills.
 * - Bottom strip: locations and address (Google Maps); the satisfaction badge sits on its line. On desktop the
 *   line sits under the founder and the text above him, so his arm never hides the address.
 * - Entrance runs once on load; every animation is off under reduced motion (globals.css).
 */
export async function Hero() {
  const site = await getSite();
  const common = { alt: HERO_ALT, sizes: "100vw" };
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, src: "/hero/hero-dusk.webp", width: 1672, height: 941 });
  // The <img> carries the mobile image; the desktop one comes from the <source> above it.
  const { props: heroImg } = getImageProps({ ...common, src: "/hero/hero-dusk-mobile.webp", width: 941, height: 1672 });

  return (
    <>
    <section
      data-theme="dark"
      aria-labelledby="hero-title"
      className="relative isolate flex h-svh flex-col overflow-hidden bg-[#08090a] max-lg:border-b-0! lg:h-auto lg:min-h-svh"
    >
      {/* Background: fades in from black, then a slow one-off zoom */}
      <HeroParallax className="absolute inset-x-0 top-0 -bottom-6 -z-30">
        <div className="hero-bg-in size-full">
          <div className="hero-kenburns relative size-full">
            {/* Art direction (Next docs, getImageProps): landscape render on desktop, portrait on
                mobile (sky on top for the text). Only the matching source is downloaded. */}
            <picture>
              <source media="(min-width: 1024px)" srcSet={desktopSrcSet} sizes="100vw" />
              <img
                {...heroImg}
                alt={HERO_ALT}
                loading="eager"
                fetchPriority="high"
                className="absolute inset-0 size-full object-cover object-[60%_center] brightness-[0.55] saturate-[0.9] lg:object-[70%_center]"
              />
            </picture>
          </div>
        </div>
      </HeroParallax>

      {/* Overlays */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        {/* Left: text side */}
        <div className="absolute inset-0 hidden bg-[linear-gradient(to_right,rgb(8_9_10/0.92)_0%,rgb(8_9_10/0.7)_35%,transparent_60%)] lg:block" />
        {/* Mobile: top to bottom behind the text */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(8_9_10/0.9)_0%,transparent_45%)] lg:hidden" />
        {/* Bottom 30% */}
        <div className="absolute inset-x-0 bottom-0 h-[30%] bg-[linear-gradient(to_top,rgb(8_9_10/0.9),transparent)]" />
        {/* Blueprint grid: 80px, white at 4%, left side only, fading toward the centre. Desktop only. */}
        <div className="absolute inset-y-0 left-0 hidden w-full bg-[linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-size-[80px_80px] mask-[linear-gradient(to_right,black_0%,black_20%,transparent_50%)] lg:block" />
      </div>

      {/* Text */}
      <div
        className={cn(
          "relative z-10 mx-auto flex w-full max-w-[1320px] flex-col px-(--pad)",
          "shrink-0 pt-[calc(var(--header-h)+16px)]",
          "lg:flex-1 lg:justify-center lg:pt-[calc(var(--header-h)+72px)] lg:pb-[140px]",
        )}
      >
        {/* Inline-size container: the heading is sized against this column (cqw). */}
        <div className="[container-type:inline-size] lg:max-w-[min(560px,48%)]">
          <p
            style={step(0)}
            className="hero-item flex items-center gap-2 font-sub text-[10px] leading-snug font-bold tracking-[0.1em] whitespace-nowrap text-gold uppercase min-[380px]:text-[11px] lg:gap-3 lg:text-xs lg:tracking-[0.14em]"
          >
            <span aria-hidden className="h-px w-5 shrink-0 bg-gold lg:w-7" />
            {/* Shorter on mobile so it fits on one line */}
            <span className="lg:hidden">NIT Trichy &amp; IIT Bombay alumni</span>
            <span className="max-lg:hidden">Alumni of NIT Trichy &amp; IIT Bombay</span>
          </p>

          <h1
            id="hero-title"
            aria-label="Where Vision Becomes Reality"
            style={step(1)}
            // "Becomes Reality" is ~10.64em wide in Conthrax: the cqw cap keeps the heading on
            // exactly two lines in the 560px column (so ~52px max instead of 58px).
            className="hero-item mt-4 font-display text-[min(30px,calc(100cqw/10.8))] leading-[1.15] font-semibold text-white lg:mt-6 lg:text-[min(clamp(32px,4vw,58px),calc(100cqw/10.8))]"
          >
            <span aria-hidden className="block">
              Where Vision
            </span>
            <span aria-hidden className="hero-sweep block">
              Becomes Reality
            </span>
          </h1>

          <p style={step(2)} className="hero-item mt-3 max-w-[460px] text-[17px] leading-[1.5] text-[#c9ced3] lg:mt-5 lg:leading-[1.6]">
            Your most trusted partner for building your dream project.
          </p>

          <div style={step(3)} className="hero-item mt-5 flex flex-col gap-2.5 sm:flex-row lg:mt-9 lg:gap-3">
            <Link
              href={estimateHref}
              className={cn(buttonVariants({ variant: "pill-light", size: "pill" }), "btn-shine w-full sm:w-auto")}
            >
              Get free estimate
              <ArrowRight aria-hidden strokeWidth={1.5} className="transition-transform duration-300 group-hover/button:translate-x-1" />
            </Link>
            <Link
              href="/construction"
              className={cn(
                buttonVariants({ variant: "pill", size: "pill" }),
                "w-full border-white/20 bg-black/30 text-white backdrop-blur-[12px] hover:border-gold sm:w-auto",
              )}
            >
              See our projects
            </Link>
          </div>

          <MustVisit className="hero-item mt-5 lg:mt-6" style={step(4)} />

          {/* Stat pills (desktop; mobile has a vertical stack next to the founder) */}
          <Awards site={site} className="hero-item mt-8 hidden lg:flex" style={step(5)} />
        </div>
      </div>

      {/* Founder: mobile in flow under the text; desktop bottom-right, above the strip */}
      <div className="pointer-events-none relative z-20 mx-auto mt-3 flex min-h-0 w-full max-w-[1320px] flex-1 items-end justify-end px-(--pad) lg:absolute lg:flex-none lg:items-stretch lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[84%] lg:pb-0 lg:pr-[calc(var(--pad)+64px)]">
        <div className="hero-founder-in relative aspect-[2/3] h-full max-h-[58svh] max-w-[88vw] lg:max-h-none lg:max-w-[44vw]">
          {/* Warm gold glow, ~600px */}
          <div
            aria-hidden
            className="absolute top-[42%] left-1/2 aspect-square w-[min(600px,140%)] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(207_165_72/0.18),transparent)]"
          />
          <Image
            src={site.founder.photo}
            alt={`${site.founder.name}, ${site.founder.role}`}
            fill
            sizes="(min-width: 1024px) 44vw, 75vw"
            loading="eager"
            className="object-contain object-bottom drop-shadow-[0_0_28px_rgb(8_9_10/0.75)] max-lg:mask-[linear-gradient(to_bottom,black_80%,transparent_100%)]"
          />
          {/* Glass name card by his elbow (desktop) */}
          <div className={cn(glass, "hero-late absolute top-[71%] left-[34%] hidden -translate-x-full rounded-sm px-4 py-3 lg:block")}>
            <p className="font-sub text-sm leading-tight font-bold whitespace-nowrap text-white">Ar. {site.founder.name}</p>
            <p className="mt-1 text-xs leading-tight whitespace-nowrap text-[#a0a9b2]">Founder &amp; Architect · NIT Trichy</p>
          </div>
          {/* Glass name card (mobile): 16px from the screen's left edge, level with his belt.
              Anchored 48px above the hero's bottom edge (not a % of his height), so it is never clipped.
              It stays crisp: the founder fades via his own mask, and the full-width fade sits under this layer.
              `left` is relative to this box (right-aligned in the hero), hence the calc. */}
          <div className="hero-card-mobile absolute bottom-12 left-[calc(16px-100vw+var(--pad)+100%)] z-30 rounded-sm border border-[rgb(207_165_72/0.35)] bg-[rgb(12_13_13/0.75)] px-3.5 py-2.5 shadow-[0_8px_24px_rgb(0_0_0/0.5)] backdrop-blur-[14px] lg:hidden">
            <p className="flex items-center gap-2 font-sub text-[13px] leading-tight whitespace-nowrap text-white">
              <span aria-hidden className="h-px w-4 bg-gold" />
              Ar. {site.founder.name}
            </p>
            <p className="mt-1 pl-6 text-[11px] leading-tight whitespace-nowrap text-[#d4d8dc]">{site.founder.role} · NIT Trichy</p>
          </div>
        </div>

        {/* Satisfaction badge. Desktop: bottom-right, ~40px in, centred on the strip line (line is
            88px up: 32px + the 56px strip). Mobile: just left of the founder, above the strip.
            Gentle float + soft gold glow; fades in last. */}
        <div className="hero-badge absolute right-10 bottom-[33px] hidden size-[110px] lg:block">
          <Badge sizes="110px" />
        </div>

      </div>

      {/* Mobile: the background fades to solid #08090A right at the hero's bottom edge, so the
          trust band below joins with no visible line and no blank gap. It sits under the founder
          layer: he fades out through his own mask (bottom 20%), and his name card stays crisp. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -bottom-px z-[15] h-[110px] bg-[linear-gradient(to_bottom,transparent,#08090a)] lg:hidden"
      />

      {/* Bottom strip line: its own layer under the founder (he stands in front of it) */}
      <div aria-hidden className="hero-late pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden lg:bottom-8 lg:block">
        <div className="mx-auto max-w-[1320px] px-(--pad)">
          <div className="h-[84px] border-t border-white/10 lg:h-14" />
        </div>
      </div>

      {/* Bottom strip text: above the founder, so he never hides the cities or address */}
      <div className="hero-late absolute inset-x-0 bottom-0 z-30 hidden w-full lg:bottom-8 lg:block">
        <div className="mx-auto max-w-[1320px] px-(--pad)">
          <div className="flex h-[84px] flex-col items-center justify-center gap-0.5 pt-1 text-center lg:h-14 lg:flex-row lg:justify-start lg:gap-10 lg:pt-0 lg:text-left">
            <p className="font-sub text-[10px] font-bold tracking-[0.08em] whitespace-nowrap text-[#a0a9b2] uppercase min-[380px]:text-[11px] lg:text-xs lg:tracking-[0.12em]">
              Bengaluru <span aria-hidden className="mx-1 text-gold lg:mx-1.5">&bull;</span> Northeast{" "}
              <span aria-hidden className="mx-1 text-gold lg:mx-1.5">&bull;</span> Silchar
            </p>
            <a
              href={site.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-sm text-xs text-[#a0a9b2] lg:text-[13px] transition-colors hover:text-white lg:min-h-0"
            >
              <MapPin aria-hidden strokeWidth={1.5} className="size-4 shrink-0 text-gold" />
              Sonai Road, Opp. Kia Showroom, Silchar
              <span className="sr-only">(opens Google Maps in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
    <TrustBand site={site} />
    </>
  );
}

/**
 * Mobile only: the trust band right under the hero (awards, badge, cities, address), so nothing
 * sits on the founder. Same #08090A as the hero's bottom edge, so the two read as one block.
 */
function TrustBand({ site }: { site: Site }) {
  return (
    <section data-theme="dark" data-flow="keep" aria-label="Awards and location" className="border-t-0! bg-[#08090a] p-6 lg:hidden">
      <Reveal>
        <ul aria-label="Awards" className="reveal-item grid grid-cols-2" style={step(0)}>
          {site.awards.map((a, i) => (
            <li key={a.title} className={cn("flex flex-col items-center px-3 text-center", i > 0 && "border-l border-white/12")}>
              <Laurel className="h-[30px] w-[26px] text-gold" />
              <span className="mt-2 font-sub text-xs font-bold tracking-[0.04em] text-white">{a.title}</span>
              <span className="mt-1 text-[11px] leading-snug text-[#a3a8a4]">{a.sub}</span>
            </li>
          ))}
        </ul>

        <div className="reveal-item mt-6 flex items-center justify-center gap-3" style={step(1)}>
          <div className="relative size-16 shrink-0">
            <Badge sizes="64px" decorative />
          </div>
          <p className="text-[11px] text-[#a3a8a4]">100% satisfaction guarantee</p>
        </div>

        <div className="reveal-item mt-6 flex flex-col items-center gap-1 border-t border-white/10 pt-5 text-center" style={step(2)}>
          <p className="font-sub text-[10px] font-bold tracking-[0.08em] whitespace-nowrap text-[#a0a9b2] uppercase min-[380px]:text-[11px]">
            Bengaluru <span aria-hidden className="mx-1 text-gold">&bull;</span> Northeast{" "}
            <span aria-hidden className="mx-1 text-gold">&bull;</span> Silchar
          </p>
          <a
            href={site.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-sm text-xs text-[#a0a9b2] transition-colors hover:text-white"
          >
            <MapPin aria-hidden strokeWidth={1.5} className="size-4 shrink-0 text-gold" />
            Sonai Road, Opp. Kia Showroom, Silchar
            <span className="sr-only">(opens Google Maps in a new tab)</span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}

/** Desktop hero awards: gold laurel + title + sub line, no box, divider between them. */
function Awards({ site, className, style }: { site: Site; className?: string; style?: CSSProperties }) {
  return (
    <ul style={style} aria-label="Awards" className={cn("flex", className)}>
      {site.awards.map((a, i) => (
        <li key={a.title} className={cn("flex items-center gap-3 px-3.5 first:pl-0", i > 0 && "border-l border-white/12")}>
          <Laurel className="h-[30px] w-[26px] shrink-0 text-gold" />
          <span>
            <span className="block font-sub text-[13px] font-bold tracking-[0.04em] whitespace-nowrap text-white">{a.title}</span>
            <span className="mt-0.5 block text-xs whitespace-nowrap text-[#a3a8a4]">{a.sub}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** 100% satisfaction guarantee badge with a soft gold glow behind it. */
function Badge({ sizes, decorative }: { sizes: string; decorative?: boolean }) {
  return (
    <>
      <div aria-hidden className="absolute -inset-1/4 rounded-full bg-[radial-gradient(closest-side,rgb(207_165_72/0.3),transparent)]" />
      <Image
        src="/badges/satisfaction-guarantee.webp"
        alt={decorative ? "" : "100% satisfaction guarantee"}
        width={440}
        height={440}
        sizes={sizes}
        className="relative size-full"
      />
    </>
  );
}
