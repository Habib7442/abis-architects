import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { HeroParallax } from "@/components/home/hero-parallax";
import { buttonVariants } from "@/components/ui/button";
import { estimateHref, site } from "@/lib/site";
import { cn } from "@/lib/utils";

const HERO_ALT = "A three-storey modern home at dusk with warm lit balconies, trees and a palm in the garden";

/** Stagger index for the text entrance (80ms apart, globals.css `.hero-item`). */
const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** Frosted dark glass: card, stat pills, secondary button. */
const glass = "border border-white/10 bg-black/40 backdrop-blur-[12px]";

const stats = [
  { value: `${site.yearsExperience}+`, label: "Years" },
  { value: `${site.designsDelivered}+`, label: "Designs" },
  { value: `${site.googleRating}`, label: "Google", star: true },
];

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
export function Hero() {
  const common = { alt: HERO_ALT, sizes: "100vw" };
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, src: "/hero/hero-dusk.webp", width: 1672, height: 941 });
  // The <img> carries the mobile image; the desktop one comes from the <source> above it.
  const { props: heroImg } = getImageProps({ ...common, src: "/hero/hero-dusk-mobile.webp", width: 941, height: 1672 });

  return (
    <section
      data-theme="dark"
      aria-labelledby="hero-title"
      className="relative isolate flex h-svh flex-col overflow-hidden bg-[#08090a] lg:h-auto lg:min-h-svh"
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
        {/* Blueprint grid: 80px, white at 4%, left side only, fading toward the centre */}
        <div className="absolute inset-y-0 left-0 w-full bg-[linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-size-[80px_80px] mask-[linear-gradient(to_right,black_0%,black_20%,transparent_50%)]" />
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
              href="/projects"
              className={cn(
                buttonVariants({ variant: "pill", size: "pill" }),
                "w-full border-white/20 bg-black/30 text-white backdrop-blur-[12px] hover:border-gold sm:w-auto",
              )}
            >
              See our projects
            </Link>
          </div>

          {/* Stat pills (desktop; mobile has a vertical stack next to the founder) */}
          <StatPills className="hero-item mt-10 hidden gap-2 text-[13px] lg:flex" style={step(4)} />
        </div>
      </div>

      {/* Founder: mobile in flow under the text; desktop bottom-right, above the strip */}
      <div className="pointer-events-none relative z-20 mx-auto mt-3 flex min-h-0 w-full max-w-[1320px] flex-1 items-end justify-end px-(--pad) lg:absolute lg:flex-none lg:items-stretch lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[84%] lg:pb-0 lg:pr-[calc(var(--pad)+64px)]">
        <div className="hero-founder-in relative aspect-[2/3] h-full max-h-[56svh] max-w-[88vw] lg:max-h-none lg:max-w-[44vw]">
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
            className="object-contain object-bottom drop-shadow-[0_0_28px_rgb(8_9_10/0.75)]"
          />
          {/* Glass name card by his elbow (desktop) */}
          <div className={cn(glass, "hero-late absolute top-[74%] left-[8%] hidden -translate-x-full rounded-sm px-4 py-3 lg:block")}>
            <p className="font-sub text-sm leading-tight font-bold whitespace-nowrap text-white">Ar. {site.founder.name}</p>
            <p className="mt-1 text-xs leading-tight whitespace-nowrap text-[#a0a9b2]">Founder &amp; Architect · NIT Trichy</p>
          </div>
        </div>

        {/* Satisfaction badge. Desktop: bottom-right, ~40px in, centred on the strip line (line is
            88px up: 32px + the 56px strip). Mobile: just left of the founder, above the strip.
            Gentle float + soft gold glow; fades in last. */}
        <div className="hero-badge absolute right-10 bottom-[33px] hidden size-[110px] lg:block">
          <Badge sizes="110px" />
        </div>

      </div>

      {/* Mobile: dark fade over the founder's legs so the strip text sits on a dark area.
          Starts ~70px above the cities line, ends at #08090A 95%. Under the strip text, over him. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-[154px] bg-[linear-gradient(to_bottom,transparent_0%,rgb(8_9_10/0.95)_55%,rgb(8_9_10/0.95)_100%)] lg:hidden"
      />

      {/* Mobile: stat pills (vertical) and the badge, bottom-left beside the founder, above the fade */}
      <div className="absolute bottom-[92px] left-(--pad) z-30 flex flex-col items-start gap-1.5 lg:hidden">
        <StatPills compact className="hero-item flex-col items-start gap-1.5 text-xs" style={step(4)} />
        <div className="hero-badge relative mt-2 size-[72px]">
          <Badge sizes="72px" />
        </div>
      </div>

      {/* Bottom strip line: its own layer under the founder (he stands in front of it) */}
      <div aria-hidden className="hero-late pointer-events-none absolute inset-x-0 bottom-0 z-10 lg:bottom-8">
        <div className="mx-auto max-w-[1320px] px-(--pad)">
          <div className="h-[84px] border-t border-white/10 lg:h-14" />
        </div>
      </div>

      {/* Bottom strip text: above the founder, so he never hides the cities or address */}
      <div className="hero-late absolute inset-x-0 bottom-0 z-30 w-full lg:bottom-8">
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
  );
}

/** Glass stat pills; the layout (row or column) comes from `className`. */
function StatPills({ className, style, compact }: { className?: string; style?: CSSProperties; compact?: boolean }) {
  // Compact (mobile): Years and Designs only.
  const items = compact ? stats.filter((s) => !s.star) : stats;
  return (
    <ul style={style} aria-label="ABIS in numbers" className={cn("flex", className)}>
      {items.map((s) => (
        <li key={s.label} className={cn(glass, "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 leading-none text-[#c9ced3] lg:px-4 lg:py-2")}>
          {s.star && (
            <span aria-hidden className="text-gold">
              ★
            </span>
          )}
          <span className="font-semibold text-white">{s.value}</span>
          {s.label}
        </li>
      ))}
    </ul>
  );
}

/** 100% satisfaction guarantee badge with a soft gold glow behind it. */
function Badge({ sizes }: { sizes: string }) {
  return (
    <>
      <div aria-hidden className="absolute -inset-1/4 rounded-full bg-[radial-gradient(closest-side,rgb(207_165_72/0.3),transparent)]" />
      <Image
        src="/badges/satisfaction-guarantee.webp"
        alt="100% satisfaction guarantee"
        width={440}
        height={440}
        sizes={sizes}
        className="relative size-full"
      />
    </>
  );
}
