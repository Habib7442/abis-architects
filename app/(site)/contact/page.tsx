import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Clock, GraduationCap, Mail, MapPin, Phone, ShieldCheck, Star } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { GoldSocials } from "@/components/site/gold-socials";
import { MustVisit } from "@/components/site/must-visit";
import { WhatsappIcon } from "@/components/site/social-icons";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/chip";
import { getContactContent } from "@/lib/content/contact";
import { siteUrl } from "@/lib/site";
import { getSite } from "@/sanity/lib/queries";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const contact = getContactContent(site);
  return {
    title: contact.meta.title,
    description: contact.meta.description,
    alternates: { canonical: "/contact" },
    openGraph: { title: contact.meta.title, description: contact.meta.description, url: "/contact", images: [site.ogImage] },
  };
}

const container = "mx-auto max-w-[1320px] px-(--pad)";
const glass = "rounded-sm border border-white/10 bg-black/40 backdrop-blur-[12px]";

/** ContactPage + FAQPage JSON-LD. The business itself (with its ContactPoint) is site-wide. */
async function ContactJsonLd() {
  const contact = getContactContent(await getSite());
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      url: `${siteUrl}/contact`,
      name: contact.meta.title,
      about: { "@id": `${siteUrl}/#business` },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: contact.faqs.map((q) => ({
        "@type": "Question",
        name: q.q,
        acceptedAnswer: { "@type": "Answer", text: q.a },
      })),
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Quick contact card: glass, icon on top, gold border + 4px lift on hover (transform only). */
function QuickCard({ href, icon, title, value, external }: { href: string; icon: ReactNode; title: string; value: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        glass,
        "group flex h-full min-h-[112px] flex-col gap-3 p-5 lg:min-h-[132px] lg:gap-4 transition-[transform,border-color] duration-300 ease-arch hover:-translate-y-1 hover:border-gold/70 focus-visible:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:p-6",
      )}
    >
      {icon}
      <span>
        <span className="block font-sub text-[13px] font-bold tracking-[0.06em] text-[#a3a8a4] uppercase">{title}</span>
        <span className="mt-1.5 block text-base leading-snug text-white [&_.email]:text-sm">{value}</span>
        {external && <span className="sr-only">(opens in a new tab)</span>}
      </span>
    </a>
  );
}

const iconCls = "size-6 text-gold";

/** Lets a long email wrap after the @ instead of mid-word. */
function EmailWrap({ email }: { email: string }) {
  const [user, domain] = email.split("@");
  return (
    <span className="email">
      {user}@<wbr />
      {domain}
    </span>
  );
}

/**
 * /contact (prompts/015). Header, quick contact cards, then the form and the office details
 * (form first on mobile, right on desktop), trust strip, social row and a short FAQ.
 * The final CTA band is hidden on this route (SiteCta); the footer stays.
 */
export default async function ContactPage() {
  const site = await getSite();
  const contact = getContactContent(site);
  const { cards, office, trust } = contact;
  return (
    <>
      <ContactJsonLd />
      <section
        data-theme="dark"
        aria-labelledby="contact-title"
        className="relative isolate overflow-clip bg-[#08090a] pt-[calc(var(--header-h)+40px)] pb-20 text-white lg:pt-[calc(var(--header-h)+72px)] lg:pb-24"
      >
        {/* Faint blueprint grid + warm glow. overflow-clip so focusing a field can't scroll sideways. */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(255_255_255/0.03)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.03)_1px,transparent_1px)] bg-size-[64px_64px] mask-[linear-gradient(to_bottom,black,transparent_70%)]"
        />
        <div
          aria-hidden
          className="absolute top-[30%] right-[-10%] -z-10 aspect-square w-[min(900px,120vw)] rounded-full bg-[radial-gradient(closest-side,rgb(207_165_72/0.07),transparent)]"
        />

        <div className={container}>
          {/* 1. Header */}
          <Eyebrow>{contact.eyebrow}</Eyebrow>
          <h1 id="contact-title" className="mt-5 font-display text-[30px] leading-[1.15] font-semibold lg:text-[clamp(34px,3.4vw,48px)]">
            {contact.titleLead} <span className="text-gold">{contact.titleAccent}</span>
          </h1>
          <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-[#c9ced3]">{contact.lead}</p>
          <MustVisit className="mt-6" />

          {/* 2. Quick contact cards */}
          <ul className="mt-10 grid gap-3 min-[480px]:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-4">
            <li>
              <QuickCard href={site.phoneHref} icon={<Phone aria-hidden strokeWidth={1.5} className={iconCls} />} title={cards.call.title} value={site.phoneDisplay} />
            </li>
            <li>
              <QuickCard
                href={site.whatsappHref}
                external
                icon={<WhatsappIcon aria-hidden className="size-6 text-whatsapp" />}
                title={cards.whatsapp.title}
                value={cards.whatsapp.value}
              />
            </li>
            <li>
              <QuickCard href={`mailto:${site.email}`} icon={<Mail aria-hidden strokeWidth={1.5} className={iconCls} />} title={cards.email.title} value={<EmailWrap email={site.email} />} />
            </li>
            <li>
              <QuickCard
                href={site.directionsUrl}
                external
                icon={<MapPin aria-hidden strokeWidth={1.5} className={iconCls} />}
                title={cards.visit.title}
                value={cards.visit.value}
              />
            </li>
          </ul>

          {/* 3. Form (first on mobile, right on desktop) + office details and map */}
          <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[45fr_55fr] lg:gap-14">
            <div className={cn(glass, "min-w-0 p-5 sm:p-8 lg:col-start-2 lg:row-start-1 lg:p-10")}>
              <ContactForm />
            </div>

            <div className="flex min-w-0 flex-col lg:col-start-1 lg:row-start-1">
              <h2 className="font-display text-[22px] leading-tight font-semibold lg:text-[26px]">{office.title}</h2>
              <address className="mt-5 flex gap-3 text-base leading-relaxed text-[#d4d8dc] not-italic">
                <MapPin aria-hidden strokeWidth={1.5} className="mt-1 size-5 shrink-0 text-gold" />
                {office.address}
              </address>
              <div className="mt-4 flex gap-3 text-base leading-relaxed text-[#d4d8dc]">
                <Clock aria-hidden strokeWidth={1.5} className="mt-1 size-5 shrink-0 text-gold" />
                <p>
                  {office.hours.map((h) => (
                    <span key={h} className="block">
                      {h}
                    </span>
                  ))}
                </p>
              </div>
              <p className="mt-5 text-base text-[#c9ced3]">
                {office.areasLabel}{" "}
                <span className="font-sub text-sm font-bold tracking-[0.06em] text-white uppercase">
                  {office.areas.map((a, i) => (
                    <span key={a}>
                      {i > 0 && <span aria-hidden className="mx-1.5 text-gold">&bull;</span>}
                      {a}
                    </span>
                  ))}
                </span>
              </p>

              {/* Phones: 4:3. Desktop: fills the rest of the column, so it ends level with the form card. */}
              <div className="mt-7 aspect-[4/3] overflow-hidden rounded-sm border border-white/12 bg-[#121416] lg:aspect-auto lg:min-h-[280px] lg:flex-1">
                <iframe
                  src={site.mapEmbedUrl}
                  title={office.mapTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="size-full border-0 [filter:grayscale(1)_invert(0.9)_contrast(0.9)_hue-rotate(180deg)]"
                />
              </div>
              <a
                href={site.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "secondary-dark", size: "pill" }), "mt-5 self-start rounded-full")}
              >
                {office.directions}
                <ArrowUpRight aria-hidden strokeWidth={1.5} />
                <span className="sr-only">(opens Google Maps in a new tab)</span>
              </a>
            </div>
          </div>

          {/* 4. Trust strip + 5. social row */}
          <div className="mt-16 border-y border-white/10 py-8 lg:mt-20">
            <ul className="grid gap-5 sm:grid-cols-2 lg:flex lg:items-center lg:justify-between lg:gap-8">
              <li className="flex items-center gap-3 text-base text-[#d4d8dc]">
                <ShieldCheck aria-hidden strokeWidth={1.5} className="size-5 shrink-0 text-gold" />
                {trust.coa}
              </li>
              <li className="flex items-center gap-3 text-base text-[#d4d8dc]">
                <GraduationCap aria-hidden strokeWidth={1.5} className="size-5 shrink-0 text-gold" />
                {trust.alumni}
              </li>
              <li className="flex items-center gap-3 text-base text-[#d4d8dc]">
                <Star aria-hidden strokeWidth={1.5} className="size-5 shrink-0 fill-gold text-gold" />
                <a href={site.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-white hover:underline">
                  {trust.rating}
                  <span className="sr-only">(opens Google in a new tab)</span>
                </a>
              </li>
              <li className="flex items-center gap-3 text-base text-[#d4d8dc]">
                <Image src="/badges/satisfaction-guarantee.webp" alt="" width={440} height={440} sizes="32px" className="size-8 shrink-0" />
                {trust.guarantee}
              </li>
            </ul>
            <div className="mt-8 flex flex-col items-start gap-3 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:gap-5">
              <p className="flex items-center gap-3 font-sub text-xs font-bold tracking-[0.12em] text-[#a3a8a4] uppercase">
                <span aria-hidden className="h-px w-6 bg-gold" />
                {contact.follow}
              </p>
              <GoldSocials sizeClass="size-11" sizes="44px" />
            </div>
          </div>

          {/* 6. FAQ (native details/summary: works with keyboard and screen readers, no JS) */}
          <div className="mt-16 lg:mt-20 lg:grid lg:grid-cols-[45fr_55fr] lg:gap-14">
            <div>
              <h2 className="font-display text-[22px] leading-tight font-semibold lg:text-[26px]">{contact.faqTitle}</h2>
              <p className="mt-3 text-base text-[#c9ced3]">{contact.faqHelp}</p>
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "whatsapp", size: "sm" }), "mt-4 rounded-full")}
              >
                <WhatsappIcon aria-hidden className="size-4" />
                {contact.faqHelpButton}
                <span className="sr-only">on WhatsApp (opens in a new tab)</span>
              </a>
            </div>
            <div className="mt-6 border-t border-white/10 lg:mt-0">
              {contact.faqs.map((item) => (
                <details key={item.q} className="group border-b border-white/10">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium text-white [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <ChevronDown
                      aria-hidden
                      strokeWidth={1.5}
                      className="size-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
                    />
                  </summary>
                  <p className="pb-5 text-base leading-relaxed text-[#c9ced3]">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
