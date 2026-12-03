import Image from "next/image";
import { LinkedinIcon } from "@/components/site/social-icons";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The gold social badges (/public/social), in this order. */
const badges = [
  { name: "Instagram", src: "/social/instagram.webp", href: site.socials.instagram },
  { name: "YouTube", src: "/social/youtube.webp", href: site.youtubeChannel },
  { name: "Facebook", src: "/social/facebook.webp", href: site.socials.facebook },
  { name: "WhatsApp", src: "/social/whatsapp.webp", href: site.whatsappHref },
];

/**
 * Row of gold social badges, used in the "On screen" header and the footer so they match.
 * `size` is in px (Tailwind classes passed via `sizeClass` handle responsive sizes).
 * Hover: lifts 3px, scales to 1.08 and a soft gold glow fades in (globals.css `.gold-social`).
 * `linkedin` adds LinkedIn as a gold line icon, since there's no gold badge for it.
 */
export function GoldSocials({
  sizeClass,
  sizes,
  linkedin,
  className,
}: {
  sizeClass: string;
  sizes: string;
  linkedin?: boolean;
  className?: string;
}) {
  return (
    <ul className={cn("flex items-center gap-3.5", className)}>
      {badges.map((b) => (
        <li key={b.name}>
          <a
            href={b.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`ABIS on ${b.name} (opens in a new tab)`}
            className={cn("gold-social block rounded-full", sizeClass)}
          >
            <Image src={b.src} alt="" width={176} height={176} sizes={sizes} className="relative size-full" />
          </a>
        </li>
      ))}
      {linkedin && (
        <li>
          <a
            href={site.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ABIS on LinkedIn (opens in a new tab)"
            className={cn("gold-social grid place-items-center rounded-full border border-gold/70 bg-black text-gold", sizeClass)}
          >
            <LinkedinIcon className="relative size-1/2" />
          </a>
        </li>
      )}
    </ul>
  );
}
