import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { MustVisit } from "@/components/site/must-visit";
import { buttonVariants } from "@/components/ui/button";
import { getSite } from "@/sanity/lib/queries";
import { cn } from "@/lib/utils";

/** Light closing CTA: heading with a gold accent, a line, estimate + WhatsApp buttons. */
export async function CtaBand({
  id,
  titleLead,
  titleAccent,
  text,
  estimateLabel,
  estimateHref,
  whatsappLabel,
  className,
}: {
  id: string;
  titleLead: string;
  titleAccent: string;
  text: string;
  estimateLabel: string;
  estimateHref: string;
  whatsappLabel: string;
  className?: string;
}) {
  const site = await getSite();
  return (
    <section aria-labelledby={id} className={cn("bg-concrete py-16 lg:py-24", className)}>
      <Reveal className="mx-auto flex max-w-[1320px] flex-col items-center px-(--pad) text-center">
        <h2
          id={id}
          className="reveal-item type-h2 text-ink"
        >
          {titleLead}{" "}
          <em className="type-accent whitespace-nowrap">{titleAccent}</em>
        </h2>
        <p className="reveal-item mt-5 max-w-[48ch] text-[17px] leading-[1.6] text-balance text-slate" style={{ "--i": 1 } as CSSProperties}>
          {text}
        </p>
        <div className="reveal-item mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row" style={{ "--i": 2 } as CSSProperties}>
          <Link href={estimateHref} className={cn(buttonVariants({ variant: "pill-dark", size: "pill" }), "w-full sm:w-auto")}>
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
        <MustVisit className="reveal-item mt-7 items-center lg:justify-center" style={{ "--i": 3 } as CSSProperties} />
      </Reveal>
    </section>
  );
}
