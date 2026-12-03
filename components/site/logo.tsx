import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Header lockup: the client's gold "abis" monogram (raster, from abis_construction_logo_square.webp)
 * with the name set as live text beside it. At header size the logo's own 3D wordmark is only
 * ~7px tall and smudges on 1× screens, so the name is typeset in ink instead: sharp at any DPI.
 * Used in the header and the footer. The full raster lockup (/brand/abis-logo.webp) is for the
 * JSON-LD logo, OG image and PDFs.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="The ABIS Architects, home"
      className={cn("inline-flex min-h-11 items-center gap-2.5 rounded-sm sm:gap-3", className)}
    >
      <Image
        src="/brand/abis-mark.webp"
        alt=""
        width={517}
        height={240}
        loading="eager"
        sizes="96px"
        className="h-7 w-auto sm:h-9 lg:h-10"
      />
      <span aria-hidden className="font-sub leading-none text-ink uppercase sm:border-l sm:border-line sm:pl-3">
        {/* Eurostile Extended is wide (16.8em / 19.6em), so tracking stays small. Phones: mark +
            the name, with the sub-line under it at every width. */}
        <span className="block text-[11px] font-bold whitespace-nowrap tracking-[0.04em] min-[380px]:text-[12px] lg:text-[13px]">The ABIS Architects</span>
        <span className="mt-1 block text-[9px] font-bold whitespace-nowrap tracking-[0.08em] text-slate lg:text-[10px]">
          Design &amp; Construction
        </span>
      </span>
    </Link>
  );
}
