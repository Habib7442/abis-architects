"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowUpRight, X } from "lucide-react";
import { useSite } from "@/components/site/site-settings";
import { cn } from "@/lib/utils";

const linksFor = (site: ReturnType<typeof useSite>) => [
  { name: "Instagram", subtitle: "Reels, site updates & designs", src: "/social/instagram.webp", href: site.socials.instagram },
  { name: "YouTube", subtitle: "Full project walkthroughs", src: "/social/youtube.webp", href: site.youtubeChannel },
  { name: "Facebook", subtitle: "Stories & community updates", src: "/social/facebook.webp", href: site.socials.facebook },
  { name: "WhatsApp", subtitle: "Chat directly with our team", src: "/social/whatsapp.webp", href: site.whatsappHref },
];

/**
 * Gold "Must visit" banner. Clicking opens a dialog with individual links to
 * Instagram, YouTube, Facebook, and WhatsApp.
 */
export function MustVisit({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  const site = useSite();
  const [open, setOpen] = useState(false);
  const links = linksFor(site);

  return (
    <div className={cn("inline-flex", className)} style={style}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Must visit our social channels (opens links)"
        className="group cursor-pointer rounded-sm text-left transition-transform duration-300 ease-arch hover:-translate-y-0.5 focus-visible:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        <Image
          src="/social/must-visit-banner.png"
          alt="Must visit us on Instagram, YouTube, Facebook and WhatsApp"
          width={2172}
          height={724}
          sizes="(min-width: 640px) 390px, 340px"
          className="h-auto w-[min(100%,340px)] select-none transition-[filter] duration-300 group-hover:brightness-110 sm:w-[390px]"
          draggable={false}
        />
      </button>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-xs transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
          <Dialog.Popup
            data-theme="dark"
            className="fixed top-1/2 left-1/2 z-[71] w-[min(92vw,440px)] -translate-x-1/2 -translate-y-1/2 rounded-sm border border-white/15 bg-[#0c0d0d] p-6 text-white shadow-2xl transition-all duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 font-sub text-xs font-bold tracking-[0.14em] text-gold uppercase">
                  <span aria-hidden className="h-px w-5 bg-gold" />
                  Must visit
                </p>
                <Dialog.Title className="mt-2 font-display text-xl font-semibold text-white">
                  Connect with ABIS
                </Dialog.Title>
              </div>
              <Dialog.Close
                aria-label="Close social links"
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 text-white transition-colors hover:border-gold hover:text-gold"
              >
                <X aria-hidden strokeWidth={1.5} className="size-5" />
              </Dialog.Close>
            </div>

            <ul className="mt-5 grid gap-2.5">
              {links.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="group flex min-h-14 items-center gap-3.5 rounded-sm border border-white/10 bg-white/[0.03] px-3.5 py-2.5 transition-[border-color,background-color] duration-200 hover:border-gold/70 hover:bg-white/[0.06]"
                  >
                    <Image src={item.src} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-sub text-sm font-bold text-white">{item.name}</span>
                      <span className="block truncate text-xs text-[#a3a8a4]">{item.subtitle}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      strokeWidth={1.5}
                      className="size-4 shrink-0 text-gold transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
