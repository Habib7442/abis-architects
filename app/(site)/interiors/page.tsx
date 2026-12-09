import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { InteriorsGallery } from "@/components/interiors/interiors-gallery";
import { Reveal } from "@/components/motion/reveal";
import { MustVisit } from "@/components/site/must-visit";
import { SanityImage } from "@/components/site/sanity-image";
import { CtaPanel } from "@/components/site/site-cta";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/chip";
import { getInteriorsContent, interiorTagsOf } from "@/lib/content/interiors";
import { cropStyle, WATERMARK_SCALE } from "@/lib/project-types";
import { estimateHref, siteUrl } from "@/lib/site";
import { hotspotPosition } from "@/sanity/lib/image";
import { getInteriorsPage, getSite } from "@/sanity/lib/queries";
import { cn } from "@/lib/utils";

const ESTIMATE = `${estimateHref}?service=interiors`;

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const c = getInteriorsContent(site);
  return {
    title: c.meta.title,
    description: c.meta.description,
    alternates: { canonical: "/interiors" },
    openGraph: { title: c.meta.title, description: c.meta.description, url: "/interiors", images: [site.ogImage] },
  };
}

const container = "mx-auto max-w-[1320px] px-(--pad)";
const item = (i: number) => ({ "--i": i }) as CSSProperties;
const h2 = "font-display text-[28px] leading-[1.15] font-semibold text-white lg:text-[clamp(32px,3vw,42px)]";
const dark = "bg-[#08090a] text-white";
const darker = "bg-[#0e1012] text-white";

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
  const c = getInteriorsContent(site);
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Interior design and execution",
    serviceType: "Interior design",
    url: new URL("/interiors", siteUrl).toString(),
    description: c.meta.description,
    provider: { "@type": "GeneralContractor", name: site.name, url: siteUrl, telephone: site.phoneHref.replace("tel:", "") },
    areaServed: ["Silchar", "Hailakandi", "Kolkata"].map((name) => ({ "@type": "City", name })),
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }} />
    </>
  );
}

/**
 * /interiors: hero, what we design, services, gallery (filter + load more + lightbox), process,
 * why ABIS, FAQ, then an interiors CTA (the site-wide CTA is hidden here). Copy in
 * lib/content/interiors.ts (prompts/016); the hero, Spaces card photos and gallery come from
 * Sanity (spec 0001, step 8; spec 0002).
 */
export default async function InteriorsPage() {
  const [site, page] = await Promise.all([getSite(), getInteriorsPage()]);
  const c = getInteriorsContent(site);
  const hero = site.interiorsHero;
  // Card copy stays in code, matched to the Sanity card by title (spec 0001, interiorsPage.spaces).
  const cardText = new Map(c.spaces.items.map((s) => [s.title, s.text]));

  return (
    <>
      <JsonLd />

      {/* 1. Hero */}
      <section data-theme="dark" aria-labelledby="interiors-title" className="relative isolate overflow-clip bg-[#08090a] text-white">
        <SanityImage
          image={hero}
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="-z-20 object-cover brightness-[0.75]"
          // The editor's hotspot wins; without one, today's framing (a little below centre).
          style={{ objectPosition: hero.hotspot ? hotspotPosition(hero) : "50% 60%" }}
        />
        {/* Dark only behind the text: left 45% on desktop; on mobile the text spans the width, so a full-width wash */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(8_9_10/0.9),rgb(8_9_10/0.75)_30%,transparent_45%)] max-lg:hidden" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[rgb(8_9_10/0.6)] lg:hidden" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-linear-to-b from-transparent to-[#08090a]" />
        <Reveal className={cn(container, "flex min-h-[min(88svh,820px)] flex-col justify-center pt-[calc(var(--header-h)+48px)] pb-20 lg:pt-[calc(var(--header-h)+64px)] lg:pb-28")}>
          <div className="reveal-item">
            <Eyebrow>{c.hero.eyebrow}</Eyebrow>
          </div>
          <h1 id="interiors-title" className="reveal-item mt-6 max-w-[14ch] font-display text-[38px] leading-[1.08] font-semibold lg:text-[clamp(48px,5vw,72px)]" style={item(1)}>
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
              href="#interiors-gallery"
              className={cn(
                buttonVariants({ variant: "pill", size: "pill" }),
                "w-full border-white/20 bg-black/30 text-white backdrop-blur-[12px] hover:border-gold sm:w-auto",
              )}
            >
              {c.hero.gallery}
            </a>
          </div>
          <MustVisit className="reveal-item mt-6" style={item(4)} />
          <p className="reveal-item mt-6 flex items-center gap-3 text-base text-[#c9ced3]" style={item(5)}>
            <span aria-hidden className="h-px w-8 shrink-0 bg-gold" />
            {c.hero.trust}
          </p>
        </Reveal>
      </section>

      {/* 2. What we design */}
      <section data-theme="dark" aria-labelledby="interiors-spaces" className={cn(dark, "py-16 lg:py-24")}>
        <Reveal className={container}>
          <Heading id="interiors-spaces" eyebrow={c.spaces.eyebrow} lead={c.spaces.title} accent={c.spaces.titleAccent} />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
            {page.spaces.map((s, i) => {
              const img = s.photo;
              const text = cardText.get(s.title);
              const crop = cropStyle(img);
              // Small photo (the ~480px ABIS interiors): show it whole over a blurred copy, never stretched.
              const small = img.width < 400 || img.height < 300;
              const base = crop ? WATERMARK_SCALE : 1;
              return (
                <li
                  key={s.title}
                  className="reveal-item group relative rounded-sm border border-white/10 bg-[#0e1012] transition-colors duration-300 hover:border-gold/60 motion-reduce:transition-none"
                  style={item(2 + i)}
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-t-sm">
                    {small && <SanityImage image={img.image} alt="" fill sizes="200px" className="scale-110 object-cover opacity-50 blur-xl" />}
                    <SanityImage
                      image={img.image}
                      fill
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      className={cn(
                        "scale-(--base-scale) transition-transform duration-700 ease-arch group-hover:scale-(--hover-scale) motion-reduce:transition-none motion-reduce:group-hover:scale-(--base-scale)",
                        small ? "object-contain" : "object-cover",
                      )}
                      style={{ ...crop, "--base-scale": base, "--hover-scale": base * 1.05 } as CSSProperties}
                    />
                  </div>
                  <div className="border-t border-white/10 p-5 lg:p-6">
                    <h3 className="font-sub text-lg font-bold text-white">{s.title}</h3>
                    {text && <p className="mt-2 text-base leading-relaxed text-[#c9ced3]">{text}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>

      {/* 3. Services */}
      <section data-theme="dark" aria-labelledby="interiors-services" className={cn(darker, "border-y border-white/5 py-16 lg:py-24")}>
        <Reveal className={cn(container, "grid gap-10 lg:grid-cols-12 lg:gap-16")}>
          <div className="lg:col-span-5">
            <Heading id="interiors-services" eyebrow={c.services.eyebrow} lead={c.services.titleLead} accent={c.services.titleAccent} />
            <p className="reveal-item mt-5 max-w-[44ch] text-[17px] leading-relaxed text-[#c9ced3]" style={item(2)}>
              {c.services.lead}
            </p>
          </div>
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:col-span-7">
            {c.services.items.map((s, i) => (
              <li key={s} className="reveal-item flex items-start gap-3 border-b border-white/10 py-4 text-base text-white" style={item(3 + i)}>
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-gold/50">
                  <Check aria-hidden strokeWidth={1.5} className="size-3.5 text-gold" />
                </span>
                {s}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* 4. Gallery */}
      <section id="interiors-gallery" data-theme="dark" aria-labelledby="interiors-gallery-title" className={cn(dark, "scroll-mt-(--header-h) py-16 lg:py-24")}>
        <div className={container}>
          <Reveal className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="reveal-item">
                <Eyebrow>{c.gallery.eyebrow}</Eyebrow>
              </div>
              <h2 id="interiors-gallery-title" className={cn("reveal-item mt-5", h2)} style={item(1)}>
                {c.gallery.title}
              </h2>
            </div>
            <p className="reveal-item text-base text-[#a3a8a4] tabular-nums" style={item(2)}>
              {page.gallery.length} photos
            </p>
          </Reveal>
          <div className="mt-6">
            <InteriorsGallery images={page.gallery} tags={interiorTagsOf(page.gallery)} />
          </div>
        </div>
      </section>

      {/* 5. How it works */}
      <section data-theme="dark" aria-labelledby="interiors-process" className={cn(darker, "border-y border-white/5 py-16 lg:py-24")}>
        <Reveal className={container}>
          <Heading id="interiors-process" eyebrow={c.process.eyebrow} lead={c.process.titleLead} accent={c.process.titleAccent} />
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-6">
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

      {/* 6. Why ABIS */}
      <section data-theme="dark" aria-labelledby="interiors-why" className={cn(dark, "relative isolate overflow-clip py-16 lg:py-24")}>
        <div
          aria-hidden
          className="absolute top-1/2 left-1/2 -z-10 aspect-square w-[min(900px,140vw)] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(207_165_72/0.12),transparent)]"
        />
        <Reveal className={container}>
          <Heading id="interiors-why" eyebrow={c.why.eyebrow} lead={c.why.titleLead} accent={c.why.titleAccent} />
          <ul className="mt-10 grid gap-5 md:grid-cols-3 lg:mt-14 lg:gap-6">
            {c.why.items.map((w, i) => (
              <li
                key={w.title}
                className="reveal-item rounded-sm border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md lg:p-8"
                style={item(2 + i)}
              >
                <span aria-hidden className="block h-px w-10 bg-gold" />
                <h3 className="mt-5 font-sub text-lg font-bold text-white">{w.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-[#c9ced3]">{w.text}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* 7. FAQ */}
      <section data-theme="dark" aria-labelledby="interiors-faq" className={cn(darker, "border-t border-white/5 py-16 lg:py-24")}>
        <Reveal className={cn(container, "grid gap-8 lg:grid-cols-12 lg:gap-16")}>
          <div className="lg:col-span-4">
            <Heading id="interiors-faq" eyebrow={c.faq.eyebrow} lead={c.faq.title} />
          </div>
          <div className="reveal-item border-t border-white/10 lg:col-span-8" style={item(2)}>
            {c.faq.items.map((f) => (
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

      {/* 8. CTA */}
      <CtaPanel
        eyebrow="Interiors"
        title={
          <>
            {c.cta.titleLead} <em className="type-accent">{c.cta.titleAccent}</em>
          </>
        }
        text={c.cta.text}
        href={ESTIMATE}
        estimateLabel={c.cta.estimate}
        whatsappLabel={c.cta.whatsapp}
      />
    </>
  );
}
