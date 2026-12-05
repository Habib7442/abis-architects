"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Clapperboard, X } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { GoldSocials } from "@/components/site/gold-socials";
import { Chip } from "@/components/ui/chip";
import { getHomeContent, type OnScreenVideo } from "@/lib/content/home";
import { useSite } from "@/components/site/site-settings";
import { cn } from "@/lib/utils";

const item = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * "On screen" (home, right after the hero): ABIS's videos as one row that slides right to left
 * forever (CSS marquee in globals.css, ~100s a loop) and never pauses. Each card
 * has a rotating gold shine border; on hover it lifts and glows. A card with a
 * YouTube ID opens a dark lightbox and loads the embed only then (nothing from YouTube on page
 * load); closing removes the iframe, which stops the video. Other cards open in a new tab.
 */
export function ThumbnailMarquee() {
  const { onScreen } = getHomeContent(useSite());
  const [playing, setPlaying] = useState<OnScreenVideo | null>(null);

  return (
    <section aria-labelledby="on-screen-title" data-flow-end="tight" className="bg-paper py-16 lg:py-24">
      <Reveal>
        <div className="mx-auto max-w-[1320px] px-(--pad)">
          <div>
            <Chip icon={<Clapperboard aria-hidden strokeWidth={1.5} />} className="reveal-item" style={item(0)}>
              {onScreen.chip}
            </Chip>
            <h2 id="on-screen-title" className="reveal-item mt-6 type-h2 text-ink" style={item(1)}>
              {onScreen.titleLead} <em className="type-accent whitespace-nowrap">{onScreen.titleAccent}</em>
            </h2>
            <p className="reveal-item mt-4 max-w-[52ch] text-[17px] leading-[1.6] text-slate" style={item(2)}>
              {onScreen.lead}
            </p>
            {/* Must visit: label above the icons on mobile, one line on desktop */}
            <div className="reveal-item mt-6 flex flex-col items-start gap-3 lg:flex-row lg:items-center lg:gap-5" style={item(3)}>
              <p className="flex items-center gap-3 font-sub text-xs font-bold tracking-[0.12em] text-[#a3a8a4] uppercase">
                <span aria-hidden className="h-px w-6 bg-gold" />
                Must visit
              </p>
              <GoldSocials sizeClass="size-10 lg:size-11" sizes="44px" />
            </div>
          </div>
        </div>

        {/* 36px + 20px padding = ~56px from the icons to the cards. The padding leaves room for the hover lift and glow inside the masked row. */}
        <div
          className="marquee reveal-item mt-9 py-5"
          style={item(4)}
        >
          <div className="marquee-track flex w-max" style={{ "--marquee-duration": "100s" } as CSSProperties}>
            {[false, true].map((copy) => (
              <ul
                key={String(copy)}
                aria-hidden={copy || undefined}
                aria-label={copy ? undefined : "Videos"}
                className={cn("flex shrink-0", copy && "marquee-copy")}
              >
                {onScreen.videos.map((v, i) => (
                  // Spacing is padding, not gap, so the two copies tile exactly and -50% loops cleanly.
                  <li key={v.src} className="w-[calc(82vw+16px)] shrink-0 pr-4 md:w-[336px] lg:w-[424px] lg:pr-6">
                    <VideoCard video={v} index={i} copy={copy} onPlay={() => setPlaying(v)} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </Reveal>

      <VideoLightbox video={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}

function VideoCard({ video, index, copy, onPlay }: { video: OnScreenVideo; index: number; copy: boolean; onPlay: () => void }) {
  const site = useSite();
  const body = (
    <>
      <span className="shine-card block">
        <span className="shine-frame block" style={{ "--i": index } as CSSProperties}>
          <span className="relative block aspect-video overflow-hidden rounded-[1px] bg-concrete-2">
            <Image
              src={video.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 400px, (min-width: 768px) 320px, 82vw"
              className="object-cover"
              draggable={false}
            />
            {video.duration && (
              <span className="absolute right-2.5 bottom-2.5 rounded-sm bg-black/70 px-1.5 py-0.5 text-xs text-white tabular-nums">
                {video.duration}
              </span>
            )}
          </span>
        </span>
      </span>
      <span className="mt-4 line-clamp-2 block font-sub text-[13px] leading-snug font-bold text-ink/90 md:text-[15px] md:text-ink">{video.title}</span>
    </>
  );

  // The duplicate copy (for the seamless loop) is hidden from screen readers and the tab order.
  const a11y = copy ? { tabIndex: -1, "aria-hidden": true } : {};
  const cls = "group block w-full rounded-sm text-left";

  if (video.youtubeId) {
    return (
      <button type="button" onClick={onPlay} className={cls} aria-label={copy ? undefined : `Play video: ${video.title}`} {...a11y}>
        {body}
      </button>
    );
  }
  // TODO(content): until the video's YouTube ID or reel URL is known, the card opens the Instagram profile.
  return (
    <a
      href={video.instagramUrl ?? site.socials.instagram}
      target="_blank"
      rel="noopener noreferrer"
      className={cls}
      aria-label={copy ? undefined : `${video.title}, watch on Instagram (opens in a new tab)`}
      {...a11y}
    >
      {body}
    </a>
  );
}

const closeBtn =
  "grid size-11 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-white hover:bg-white/10";

/** Dark lightbox with the YouTube embed. The iframe exists only while open, so closing stops it. */
function VideoLightbox({ video, onClose }: { video: OnScreenVideo | null; onClose: () => void }) {
  return (
    <Dialog.Root open={video !== null} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Popup
          data-theme="dark"
          className="fixed inset-0 z-[70] flex flex-col bg-night/95 text-white transition-opacity duration-300 ease-arch data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
        >
          {video?.youtubeId && (
            <>
              <div className="flex h-16 shrink-0 items-center justify-between gap-4 px-(--pad)">
                <Dialog.Title className="truncate font-sub text-[15px] font-bold">{video.title}</Dialog.Title>
                <Dialog.Close aria-label="Close video" className={closeBtn}>
                  <X aria-hidden strokeWidth={1.5} className="size-5" />
                </Dialog.Close>
              </div>
              <div className="flex min-h-0 flex-1 items-center justify-center px-(--pad) pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                <div className="aspect-video w-full max-w-[min(1200px,calc((100svh-112px)*16/9))] overflow-hidden rounded-sm bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&playsinline=1`}
                    title={video.title}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="size-full"
                  />
                </div>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
