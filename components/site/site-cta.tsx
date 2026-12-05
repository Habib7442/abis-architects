import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { HideOnRoutes } from "@/components/site/hide-on-routes";
import { SanityImage } from "@/components/site/sanity-image";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/chip";
import { estimateHref } from "@/lib/site";
import { hotspotPosition } from "@/sanity/lib/image";
import { getSite } from "@/sanity/lib/queries";
import { cn } from "@/lib/utils";

const item = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Final CTA band above the footer, on every page except the ones that already carry a form
 * (prompts/012). Always dark: a dusk render (`ctaBackground` in Sanity settings) under a 70% black
 * overlay and a 5% blueprint grid.
 */
export function SiteCta() {
  return (
    <HideOnRoutes routes={["/estimate", "/contact", "/interiors", "/design", "/privacy", "/terms"]}>
      <CtaPanel />
    </HideOnRoutes>
  );
}

/** The CTA band itself. Pages with their own CTA copy (e.g. /interiors) render it directly. */
export async function CtaPanel({
  eyebrow = "Have a plot?",
  title = (
    <>
      Let&apos;s build something <em className="type-accent">you&apos;ll be proud of.</em>
    </>
  ),
  text,
  href = estimateHref,
  estimateLabel = "Get free estimate",
  whatsappLabel = "Chat on WhatsApp",
}: {
  eyebrow?: string;
  title?: ReactNode;
  text?: string;
  href?: string;
  estimateLabel?: string;
  whatsappLabel?: string;
}) {
  const site = await getSite();
  text ??= `Tell us about your plot and your plans. We'll get back to you ${site.responseTime}.`;
  return (
      <section
        data-theme="dark"
        aria-labelledby="site-cta-title"
        className="relative isolate bg-night py-20 text-white lg:py-[120px]"
      >
        {/* Only the scaled background is clipped (its own layer), never the heading. */}
        <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden">
          <SanityImage
            image={site.ctaBackground}
            alt=""
            fill
            sizes="100vw"
            // Render has a watermark bottom-left: scale from the top-right so it falls out of frame.
            className="scale-[1.18] object-cover"
            style={{
              transformOrigin: "100% 0%",
              // The editor's hotspot wins; without one, today's framing.
              objectPosition: site.ctaBackground.hotspot ? hotspotPosition(site.ctaBackground) : "70% 40%",
            }}
          />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-black/70" />
        {/* Blueprint grid (DESIGN §6) */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-size-[56px_56px]"
        />

        <Reveal className="mx-auto flex max-w-[1320px] flex-col items-center px-(--pad) text-center">
          <Eyebrow className="reveal-item">{eyebrow}</Eyebrow>
          <h2
            id="site-cta-title"
            className="reveal-item mt-6 max-w-[16ch] type-h1 leading-[1.2]! text-white"
            style={item(1)}
          >
            {title}
          </h2>
          <p className="reveal-item mt-6 max-w-[46ch] text-[17px] leading-[1.6] text-white/80" style={item(2)}>
            {text}
          </p>
          <div className="reveal-item mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row" style={item(3)}>
            <Link href={href} className={cn(buttonVariants({ variant: "pill-light", size: "pill" }), "w-full sm:w-auto")}>
              {estimateLabel}
              <ArrowRight aria-hidden strokeWidth={1.5} className="transition-transform group-hover/button:translate-x-1" />
            </Link>
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "whatsapp", size: "pill" }), "w-full rounded-full sm:w-auto")}
            >
              <MessageCircle aria-hidden strokeWidth={1.5} />
              {whatsappLabel}
            </a>
          </div>
          <p className="reveal-item mt-6 text-base text-white/70" style={item(4)}>
            Or call{" "}
            <a href={site.phoneHref} className="font-semibold text-white underline-offset-4 hover:underline">
              {site.phoneDisplay}
            </a>
          </p>
        </Reveal>
      </section>
  );
}
