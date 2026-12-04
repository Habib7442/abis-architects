import type { Metadata } from "next";
import { LegalToc } from "@/components/legal/legal-toc";
import { Eyebrow } from "@/components/ui/chip";
import { fullAddress, privacy as c, privacyContact, type LegalBlock } from "@/lib/content/privacy";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: c.meta.title,
  description: c.meta.description,
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: { title: c.meta.title, description: c.meta.description, url: "/privacy", images: [site.ogImage] },
};

const link = "text-gold underline-offset-4 hover:underline";

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p>{block}</p>;
  if ("list" in block)
    return (
      <ul className="list-disc space-y-1.5 pl-6 marker:text-gold">
        {block.list.map((li) => (
          <li key={li}>{li}</li>
        ))}
      </ul>
    );
  return (
    <dl className="grid gap-1.5 rounded-sm border border-white/10 bg-[#0e1012] p-5">
      <div>
        <dt className="inline text-white">Contact person: </dt>
        <dd className="inline">
          {privacyContact.name}, {privacyContact.role}
        </dd>
      </div>
      <div>
        <dt className="inline text-white">Email: </dt>
        <dd className="inline">
          <a href={`mailto:${site.email}`} className={link}>
            {site.email}
          </a>
        </dd>
      </div>
      <div>
        <dt className="inline text-white">Phone / WhatsApp: </dt>
        <dd className="inline">
          <a href={site.phoneHref} className={link}>
            {site.phoneDisplay}
          </a>
        </dd>
      </div>
      <div>
        <dt className="inline text-white">Address: </dt>
        <dd className="inline">{fullAddress}</dd>
      </div>
    </dl>
  );
}

/** /privacy: legal page. Sticky TOC (desktop) / "Jump to section" select (mobile); no CTA band. */
export default function PrivacyPage() {
  return (
    <section data-theme="dark" aria-labelledby="privacy-title" className="bg-[#08090a] pt-[calc(var(--header-h)+40px)] pb-20 text-white lg:pt-[calc(var(--header-h)+72px)] lg:pb-28">
      <div className="mx-auto max-w-[1320px] px-(--pad)">
        <header className="border-b border-white/10 pb-10 lg:pb-14">
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h1 id="privacy-title" className="mt-5 font-display text-[32px] leading-[1.15] font-semibold lg:text-[clamp(38px,3.6vw,52px)]">
            {c.title}
          </h1>
          <p className="mt-4 text-base text-[#a3a8a4]">{c.updated}</p>
        </header>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4 xl:col-span-3">
            <LegalToc items={c.sections.map(({ id, title }) => ({ id, title }))} label={c.tocLabel} jumpLabel={c.jumpLabel} />
          </div>
          <div className="max-w-[720px] lg:col-span-8 xl:col-span-9">
            {c.sections.map((s, n) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-[calc(var(--header-h)+24px)] border-b border-white/10 py-8 first:pt-0 last:border-0">
                <h2 id={`${s.id}-h`} className="font-sub text-[20px] leading-snug font-bold text-white">
                  <span className="mr-2 text-gold tabular-nums">{n + 1}.</span>
                  {s.title}
                </h2>
                <div className="mt-4 space-y-4 text-base leading-[1.75] text-[#c9ced3]">
                  {s.blocks.map((b, i) => (
                    <Block key={i} block={b} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
