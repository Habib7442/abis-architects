import Link from "next/link";
import type { ReactNode } from "react";
import { LegalToc } from "@/components/legal/legal-toc";
import { Eyebrow } from "@/components/ui/chip";
import { formatAddress, type LegalBlock, type LegalDoc } from "@/lib/content/legal";
import { getSite, type Site } from "@/sanity/lib/queries";

const link = "text-gold underline-offset-4 hover:underline";

function Block({ block, site }: { block: LegalBlock; site: Site }) {
  if (typeof block === "string") return <p>{block}</p>;
  if ("list" in block)
    return (
      <ul className="list-disc space-y-1.5 pl-6 marker:text-gold">
        {block.list.map((li) => (
          <li key={li}>{li}</li>
        ))}
      </ul>
    );
  if ("link" in block)
    return (
      <p>
        {block.link.before}
        <Link href={block.link.href} className={link}>
          {block.link.label}
        </Link>
        {block.link.after}
      </p>
    );
  const rows = [
    block.person && { label: "Contact person", value: `${block.person.name}, ${block.person.role}` },
    {
      label: "Email",
      value: (
        <a href={`mailto:${site.email}`} className={link}>
          {site.email}
        </a>
      ),
    },
    {
      label: "Phone / WhatsApp",
      value: (
        <a href={site.phoneHref} className={link}>
          {site.phoneDisplay}
        </a>
      ),
    },
    { label: "Address", value: formatAddress(site.address) },
  ].filter(Boolean) as { label: string; value: ReactNode }[];
  return (
    <dl className="grid gap-1.5 rounded-sm border border-white/10 bg-[#0e1012] p-5">
      {rows.map((r) => (
        <div key={r.label}>
          <dt className="inline text-white">{r.label}: </dt>
          <dd className="inline">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Shared legal page (/privacy, /terms): header, sticky TOC with gold active section (desktop) or a
 * "Jump to section" select (mobile), and numbered sections at max 720px. No CTA band (hidden in SiteCta).
 */
export async function LegalPage({ doc, id }: { doc: LegalDoc; id: string }) {
  const site = await getSite();
  return (
    <section
      data-theme="dark"
      aria-labelledby={id}
      className="bg-[#08090a] pt-[calc(var(--header-h)+40px)] pb-20 text-white lg:pt-[calc(var(--header-h)+72px)] lg:pb-28"
    >
      <div className="mx-auto max-w-[1320px] px-(--pad)">
        <header className="border-b border-white/10 pb-10 lg:pb-14">
          <Eyebrow>{doc.eyebrow}</Eyebrow>
          <h1 id={id} className="mt-5 font-display text-[32px] leading-[1.15] font-semibold lg:text-[clamp(38px,3.6vw,52px)]">
            {doc.title}
          </h1>
          <p className="mt-4 text-base text-[#a3a8a4]">{doc.updated}</p>
        </header>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4 xl:col-span-3">
            <LegalToc items={doc.sections.map(({ id, title }) => ({ id, title }))} label={doc.tocLabel} jumpLabel={doc.jumpLabel} />
          </div>
          <div className="max-w-[720px] lg:col-span-8 xl:col-span-9">
            {doc.sections.map((s, n) => (
              <section
                key={s.id}
                id={s.id}
                aria-labelledby={`${s.id}-h`}
                className="scroll-mt-[calc(var(--header-h)+24px)] border-b border-white/10 py-8 first:pt-0 last:border-0"
              >
                <h2 id={`${s.id}-h`} className="font-sub text-[20px] leading-snug font-bold text-white">
                  <span className="mr-2 text-gold tabular-nums">{n + 1}.</span>
                  {s.title}
                </h2>
                <div className="mt-4 space-y-4 text-base leading-[1.75] text-[#c9ced3]">
                  {s.blocks.map((b, i) => (
                    <Block key={i} block={b} site={site} />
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
