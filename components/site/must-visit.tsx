import type { CSSProperties } from "react";
import { GoldSocials } from "@/components/site/gold-socials";
import { cn } from "@/lib/utils";

/**
 * "Must visit" label + gold social badges row (from the home "On screen" section),
 * reused across page heroes right below the CTA buttons.
 */
export function MustVisit({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn("flex flex-col items-start gap-3 lg:flex-row lg:items-center lg:gap-5", className)}
      style={style}
    >
      <p className="flex items-center gap-3 font-sub text-xs font-bold tracking-[0.12em] text-[#a3a8a4] uppercase">
        <span aria-hidden className="h-px w-6 bg-gold" />
        Must visit
      </p>
      <GoldSocials sizeClass="size-10 lg:size-11" sizes="44px" />
    </div>
  );
}
