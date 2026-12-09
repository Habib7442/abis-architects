import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Box, Building2, Check, ChevronDown, DraftingCompass, LayoutGrid, MapPinned, Sofa, type LucideIcon } from "lucide-react";
import { DesignGallery } from "@/components/design/design-gallery";
import { DesignVsReality } from "@/components/home/design-vs-reality";
import { Reveal } from "@/components/motion/reveal";
import { FoundersPair } from "@/components/site/founder-portrait";
import { MustVisit } from "@/components/site/must-visit";
import { SanityImage } from "@/components/site/sanity-image";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/chip";
import { getDesignContent, toDesignGallery } from "@/lib/content/design";
import { cropStyle, WATERMARK_SCALE } from "@/lib/project-types";
import { estimateHref, siteUrl } from "@/lib/site";
import { getPhotos, getSite } from "@/sanity/lib/queries";
import { cn } from "@/lib/utils";

const ESTIMATE = `${estimateHref}?service=design`;

/**
 * The hero render (`designHero` in Sanity settings) carries the ABIS watermark bottom left: scale
 * from the opposite corner so it falls out of frame. The rule stays in code (spec 0001); a page
 * image has no watermark field.
 */
const HERO_CROP = cropStyle({ watermark: "bl" });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const c = getDesignContent(site);
  return {
    title: c.meta.title,
    description: c.meta.description,
    alternates: { canonical: "/design" },
    openGraph: { title: c.meta.title, description: c.meta.description, url: "/design", images: [site.ogImage] },
  };
}

const container = "mx-auto max-w-[1320px] px-(--pad)";
const item = (i: number) => ({ "--i": i }) as CSSProperties;
const h2 = "font-display text-[28px] leading-[1.15] font-semibold text-white lg:text-[clamp(32px,3vw,42px)]";
const dark = "bg-[#08090a] text-white";
const darker = "bg-[#0e1012] text-white";

const ICONS: Record<string, LucideIcon> = {
  map: MapPinned,
  plan: LayoutGrid,
  elevation: Building2,
  cube: Box,
  drawings: DraftingCompass,
  sofa: Sofa,
};

/** FAQ items with an answer (the others wait for ABIS). */
const answered = (c: ReturnType<typeof getDesignContent>) =>
  c.faq.items.filter((f): f is { q: string; a: string } => Boolean(f.a));

function Heading({ id, eyebrow, lead, accent, start = 0 }: { id: string; eyebrow: string; lead: string; accent?: string; start?: number }) {
  return (
    <>
      <div className="reveal-item" style={item(start)}>
        <Eyebrow>{eyebrow}</Eyebrow>
      </div>
      <h2 id={id} className={cn("reveal-item mt-5", h2)} style={item(start + 1)}>
        {lead} {accent && <span className="text-gold">{accent}</span>}
      </h2>
    </>
  );
}

async function JsonLd() {
  const site = await getSite();
  const c = getDesignContent(site);
  const faqs = answered(c);
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Architectural design and 3D planning",
    serviceType: "Architectural design",
    url: new URL("/design", siteUrl).toString(),
    description: c.meta.description,
    provider: { "@type": "GeneralContractor", name: site.name, url: siteUrl, telephone: site.phoneHref.replace("tel:", "") },
    areaServed: { "@type": "City", name: "Silchar" },
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(service).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }} />
    </>
  );
}

/**
 * /design: hero, what you get, who it's for, 3D gallery, process, why our designs (founders),
 * Design vs Reality, a "build it too?" band and FAQ. The site-wide CTA is hidden here (the
 * band carries the estimate button). Copy in lib/content/design.ts (prompts/017).
 */
export default async function DesignPage() {
  const [site, photos] = await Promise.all([getSite(), getPhotos("design")]);
  const c = getDesignContent(site);
  const faqs = answered(c);
  const gallery = toDesignGallery(photos);

  return (
    <>
      <JsonLd />

      {/* 1. Hero */}
      <section data-theme="dark" aria-labelledby="design-title" className="relative isolate overflow-clip bg-[#08090a] text-white">
        <SanityImage
          image={site.designHero}
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="-z-20 object-cover brightness-[0.7]"
          style={{ ...HERO_CROP, scale: String(WATERMARK_SCALE) }}
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(8_9_10/0.92),rgb(8_9_10/0.7)_35%,transparent_60%)] max-lg:hidden" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[rgb(8_9_10/0.6)] lg:hidden" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-linear-to-b from-transparent to-[#08090a]" />
        <Reveal className={cn(container, "flex min-h-[min(88svh,820px)] flex-col justify-center pt-[calc(var(--header-h)+48px)] pb-20 lg:pt-[calc(var(--header-h)+64px)] lg:pb-28")}>
          <div className="reveal-item">
            <Eyebrow>{c.hero.eyebrow}</Eyebrow>
          </div>
          <h1 id="design-title" className="reveal-item mt-6 max-w-[15ch] font-display text-[38px] leading-[1.08] font-semibold lg:text-[clamp(48px,5vw,72px)]" style={item(1)}>
            {c.hero.titleLead} <span className="text-gold">{c.hero.titleAccent}</span>
          </h1>
          <p className="reveal-item mt-6 max-w-[50ch] text-[17px] leading-relaxed text-[#d4d8dc] lg:text-lg" style={item(2)}>
            {c.hero.lead}
          </p>
          <div className="reveal-item mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row" style={item(3)}>
            <Link href={ESTIMATE} className={cn(buttonVariants({ variant: "pill-light", size: "pill" }), "btn-shine w-full sm:w-auto")}>
              {c.hero.estimate}
              <ArrowRight aria-hidden strokeWidth={1.5} className="transition-transform duration-300 group-hover/button:translate-x-1" />
            </Link>
            <a
              href="#design-gallery"
              className={cn(
                buttonVariants({ variant: "pill", size: "pill" }),
                "w-full border-white/20 bg-black/30 text-white backdrop-blur-[12px] hover:border-gold sm:w-auto",
              )}
            >
              {c.hero.gallery}
            </a>
          </div>
          <MustVisit className="reveal-item mt-6" style={item(4)} />
        </Reveal>
      </section>

      {/* 2. What you get */}
      <section data-theme="dark" aria-labelledby="design-deliverables" className={cn(dark, "py-16 lg:py-24")}>
        <Reveal className={container}>
          <Heading id="design-deliverables" eyebrow={c.deliverables.eyebrow} lead={c.deliverables.titleLead} accent={c.deliverables.titleAccent} />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
            {c.deliverables.items.map((d, i) => {
              const Icon = ICONS[d.icon];
              return (
                <li
                  key={d.title}
                  className="reveal-item rounded-sm border border-white/10 bg-[#0e1012] p-6 transition-colors duration-300 hover:border-gold/60 motion-reduce:transition-none lg:p-8"
                  style={item(2 + i)}
                >
                  <span className="grid size-12 place-items-center rounded-sm border border-gold/40">
                    <Icon aria-hidden strokeWidth={1.5} className="size-6 text-gold" />
                  </span>
                  <h3 className="mt-6 font-sub text-lg font-bold text-white">{d.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-[#c9ced3]">{d.text}</p>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>

      {/* 3. Who it's for */}
      <section data-theme="dark" aria-label={c.audience.eyebrow} className={cn(darker, "relative isolate overflow-clip border-y border-white/5 py-14 lg:py-20")}>
        <div
          aria-hidden
          className="absolute top-1/2 left-1/2 -z-10 aspect-square w-[min(900px,140vw)] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(207_165_72/0.1),transparent)]"
        />
        <Reveal className={container}>
          <div className="reveal-item">
            <Eyebrow>{c.audience.eyebrow}</Eyebrow>
          </div>
          <ul className="mt-8 grid gap-4 lg:grid-cols-3 lg:gap-6">
            {c.audience.items.map((a, i) => (
              <li
                key={a}
                className="reveal-item flex items-center gap-4 rounded-sm border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md lg:p-6"
                style={item(1 + i)}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-gold/50">
                  <Check aria-hidden strokeWidth={1.5} className="size-4 text-gold" />
                </span>
                <span className="font-sub text-lg leading-snug font-bold text-white">{a}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* 4. 3D gallery */}
      <section id="design-gallery" data-theme="dark" aria-labelledby="design-gallery-title" className={cn(dark, "scroll-mt-(--header-h) py-16 lg:py-24")}>
        <div className={container}>
          <Reveal className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="reveal-item">
                <Eyebrow>{c.gallery.eyebrow}</Eyebrow>
              </div>
              <h2 id="design-gallery-title" className={cn("reveal-item mt-5", h2)} style={item(1)}>
                {c.gallery.title}
              </h2>
            </div>
            <p className="reveal-item text-base text-[#a3a8a4] tabular-nums" style={item(2)}>
              {gallery.length} designs
            </p>
          </Reveal>
          <div className="mt-6">
            <DesignGallery images={gallery} />
          </div>
        </div>
      </section>

      {/* 5. How design works */}
      <section data-theme="dark" aria-labelledby="design-process" className={cn(darker, "border-y border-white/5 py-16 lg:py-24")}>
        <Reveal className={container}>
          <Heading id="design-process" eyebrow={c.process.eyebrow} lead={c.process.titleLead} accent={c.process.titleAccent} />
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-5">
            {c.process.steps.map((s, i) => (
              <li key={s.title} className="reveal-item rounded-sm border border-white/10 bg-[#08090a] p-6" style={item(2 + i)}>
                <span className="font-display text-[32px] leading-none font-semibold text-gold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-5 font-sub text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-[#c9ced3]">{s.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* 6. Why our designs */}
      <section data-theme="dark" aria-labelledby="design-why" className={cn(dark, "py-16 lg:py-24")}>
        <Reveal className={cn(container, "grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-12")}>
          {/* Founders ~20% larger than a half column: 7 of 12 columns */}
          <FoundersPair className="reveal-item lg:col-span-7" style={item(0)} />
          <div className="lg:col-span-5">
            <Heading id="design-why" eyebrow={c.why.eyebrow} lead={c.why.titleLead} accent={c.why.titleAccent} start={1} />
            <ul className="mt-8 border-t border-white/10">
              {c.why.points.map((p, i) => (
                <li key={p} className="reveal-item flex items-center gap-4 border-b border-white/10 py-4 text-[17px] text-white" style={item(3 + i)}>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-gold/50">
                    <Check aria-hidden strokeWidth={1.5} className="size-3.5 text-gold" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <p className="reveal-item mt-5 text-sm text-[#a3a8a4]" style={item(7)}>
              {c.why.licences}
            </p>
          </div>
        </Reveal>
      </section>

      {/* 7. Design vs Reality (shared with home) */}
      <DesignVsReality className="pb-8 lg:pb-10" />

      {/* 8. Next step */}
      <section data-theme="dark" aria-labelledby="design-next" className="border-b border-white/5 bg-night pt-12 pb-14 text-white lg:pt-10 lg:pb-20">
        <Reveal className={cn(container, "flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between")}>
          <div>
            <h2 id="design-next" className={cn("reveal-item", h2)}>
              {c.next.titleLead} <span className="text-gold">{c.next.titleAccent}</span>
            </h2>
            <p className="reveal-item mt-4 max-w-[52ch] text-[17px] leading-relaxed text-[#c9ced3]" style={item(1)}>
              {c.next.text}
            </p>
          </div>
          <div className="reveal-item flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row" style={item(2)}>
            <Link href={ESTIMATE} className={cn(buttonVariants({ variant: "pill-light", size: "pill" }), "w-full sm:w-auto")}>
              {c.next.estimate}
              <ArrowRight aria-hidden strokeWidth={1.5} className="transition-transform group-hover/button:translate-x-1" />
            </Link>
            <Link
              href="/construction"
              className={cn(buttonVariants({ variant: "pill", size: "pill" }), "w-full border-white/20 bg-transparent text-white hover:border-gold sm:w-auto")}
            >
              {c.next.construction}
            </Link>
          </div>
        </Reveal>
      </section>

      {/* 9. FAQ */}
      <section data-theme="dark" aria-labelledby="design-faq" className={cn(dark, "py-16 lg:py-24")}>
        <Reveal className={cn(container, "grid gap-8 lg:grid-cols-12 lg:gap-16")}>
          <div className="lg:col-span-4">
            <Heading id="design-faq" eyebrow={c.faq.eyebrow} lead={c.faq.title} />
          </div>
          <div className="reveal-item border-t border-white/10 lg:col-span-8" style={item(2)}>
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-white/10">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium text-white [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown
                    aria-hidden
                    strokeWidth={1.5}
                    className="size-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
                  />
                </summary>
                <p className="pb-5 text-base leading-relaxed text-[#c9ced3]">{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  );
}
