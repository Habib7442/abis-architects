import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ThumbnailMarquee } from "@/components/home/thumbnail-marquee";
import { AwardCards } from "@/components/media/award-cards";
import { EventGallery } from "@/components/media/event-gallery";
import { Reveal } from "@/components/motion/reveal";
import { GoldSocials } from "@/components/site/gold-socials";
import { MustVisit } from "@/components/site/must-visit";
import { Eyebrow } from "@/components/ui/chip";
import { awardMoments, awards, mediaPage as c } from "@/lib/media";
import { getSite } from "@/sanity/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    title: c.meta.title,
    description: c.meta.description,
    alternates: { canonical: "/media" },
    openGraph: { title: c.meta.title, description: c.meta.description, url: "/media", images: [site.ogImage] },
  };
}

const container = "mx-auto max-w-[1320px] px-(--pad)";
const item = (i: number) => ({ "--i": i }) as CSSProperties;
const h2 = "font-display text-[24px] leading-tight font-semibold text-white lg:text-[30px]";

/**
 * /media: Media & Recognition. Header + awards, the shared "On screen" video row, a
 * social strip, then the site-wide CTA band (layout). All data in lib/media.ts.
 */
export default function MediaPage() {
  return (
    <>
      {/* 1-2. Header + awards */}
      <section
        data-theme="dark"
        aria-labelledby="media-title"
        className="relative isolate overflow-clip bg-[#08090a] pt-[calc(var(--header-h)+40px)] pb-16 text-white lg:pt-[calc(var(--header-h)+72px)] lg:pb-24"
      >
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(255_255_255/0.03)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.03)_1px,transparent_1px)] bg-size-[64px_64px] mask-[linear-gradient(to_bottom,black,transparent_60%)]"
        />
        <Reveal className={container}>
          <div className="reveal-item" style={item(0)}>
            <Eyebrow>{c.eyebrow}</Eyebrow>
          </div>
          <h1 id="media-title" className="reveal-item mt-5 font-display text-[30px] leading-[1.15] font-semibold lg:text-[clamp(34px,3.4vw,48px)]" style={item(1)}>
            {c.titleLead} <span className="text-gold">{c.titleAccent}</span>
          </h1>
          <p className="reveal-item mt-4 max-w-[56ch] text-[17px] leading-relaxed text-[#c9ced3]" style={item(2)}>
            {c.lead}
          </p>
          <MustVisit className="reveal-item mt-6" style={item(3)} />

          <div className="reveal-item mt-14 flex items-center gap-3 lg:mt-20" style={item(4)}>
            <h2 className={h2}>{c.awardsTitle}</h2>
            <span className="grid h-7 min-w-7 place-items-center rounded-full border border-gold/50 px-2 font-sub text-xs font-bold text-gold">
              {awards.length}
            </span>
          </div>
          <div className="mt-8">
            <AwardCards awards={awards} startIndex={4} />
          </div>

          <div className="reveal-item mt-14 flex items-center gap-3 lg:mt-20" style={item(4 + awards.length)}>
            <h2 className={h2}>{c.momentsTitle}</h2>
            <span className="grid h-7 min-w-7 place-items-center rounded-full border border-gold/50 px-2 font-sub text-xs font-bold text-gold">
              {awardMoments.length}
            </span>
          </div>
          <div className="mt-8">
            <EventGallery moments={awardMoments} startIndex={5 + awards.length} />
          </div>
        </Reveal>
      </section>

      {/* 3. On screen (same component as the home page) */}
      <ThumbnailMarquee />

      {/* 4. Social strip */}
      <section data-theme="dark" aria-label="Follow us" className="bg-[#08090a] py-14 text-white lg:py-16">
        <Reveal className={container}>
          <div className="reveal-item flex flex-col items-center gap-5 border-y border-white/10 py-10 text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="font-display text-[20px] leading-tight font-semibold lg:text-[24px]">{c.follow}</p>
            <GoldSocials sizeClass="size-12" sizes="48px" />
          </div>
        </Reveal>
      </section>
    </>
  );
}
