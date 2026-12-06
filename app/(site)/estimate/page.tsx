import type { Metadata } from "next";
import { CircleCheck, MessageCircle, Phone } from "lucide-react";
import { EstimateForm } from "@/components/estimate/estimate-form";
import { MustVisit } from "@/components/site/must-visit";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/chip";
import { estimate } from "@/lib/content/estimate";
import { getSite } from "@/sanity/lib/queries";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    title: estimate.meta.title,
    description: estimate.meta.description,
    alternates: { canonical: "/estimate" },
    openGraph: { title: estimate.meta.title, description: estimate.meta.description, url: "/estimate", images: [site.ogImage] },
  };
}

/**
 * Free estimate enquiry (prompts/014). Desktop: intro + trust column (40%) left, the form in a
 * glass card (60%) right. Mobile: intro, form, then trust points.
 * The final CTA band is hidden on this route (SiteCta); the footer stays.
 */
export default async function EstimatePage() {
  const site = await getSite();
  return (
    <section
      data-theme="dark"
      aria-labelledby="estimate-title"
      className="relative isolate overflow-clip bg-[#08090a] pt-[calc(var(--header-h)+40px)] pb-20 text-white lg:pt-[calc(var(--header-h)+72px)] lg:pb-24"
    >
      {/* Faint blueprint grid + warm glow behind the form. `overflow-clip` (not hidden) so focusing
          a field can't scroll the section sideways to the off-screen glow. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(255_255_255/0.03)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.03)_1px,transparent_1px)] bg-size-[64px_64px] mask-[linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div
        aria-hidden
        className="absolute top-[10%] right-[-10%] -z-10 aspect-square w-[min(900px,120vw)] rounded-full bg-[radial-gradient(closest-side,rgb(207_165_72/0.08),transparent)]"
      />

      <div className="mx-auto grid max-w-[1320px] gap-10 px-(--pad) lg:grid-cols-[2fr_3fr] lg:gap-x-16 lg:gap-y-10">
        {/* Intro */}
        <div className="lg:col-start-1 lg:row-start-1">
          <Eyebrow>{estimate.chip}</Eyebrow>
          <h1 id="estimate-title" className="mt-5 font-display text-[30px] leading-[1.15] font-semibold text-white lg:text-[clamp(34px,3.4vw,48px)]">
            {estimate.titleLead} <span className="text-gold">{estimate.titleAccent}</span>
          </h1>
          <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-[#c9ced3] lg:text-[17px]">{estimate.lead}</p>
        </div>

        {/* Form (glass card). Desktop: stretches to the left column's height, so both end together;
            the Back/Next row sits at the card's bottom. */}
        <div className="min-w-0 rounded-sm border border-white/12 bg-white/[0.03] p-5 backdrop-blur-[14px] sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:p-10">
          <EstimateForm />
        </div>

        {/* Trust points and contact */}
        <aside aria-label="Why ABIS" className="lg:col-start-1 lg:row-start-2">
          <ul className="grid gap-3">
            {estimate.trustPoints.map((p) => (
              <li key={p} className="flex items-start gap-3 text-base leading-snug text-[#d4d8dc]">
                <CircleCheck aria-hidden strokeWidth={1.5} className="mt-0.5 size-5 shrink-0 text-gold" />
                {p}
              </li>
            ))}
          </ul>

          <div className="mt-8 border-t border-white/10 pt-6">
            <p className="text-base text-[#c9ced3]">
              {estimate.talk}{" "}
              <a href={site.phoneHref} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-white underline-offset-4 hover:underline">
                <Phone aria-hidden strokeWidth={1.5} className="size-4 text-gold" />
                Call {site.phoneDisplay}
              </a>
            </p>
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "whatsapp", size: "pill" }), "mt-3 rounded-full")}
            >
              <MessageCircle aria-hidden strokeWidth={1.5} />
              Chat on WhatsApp
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <MustVisit className="mt-6" />
          </div>

        </aside>
      </div>
    </section>
  );
}
