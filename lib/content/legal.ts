/** Shared shapes for the legal pages (/privacy, /terms). NAP comes from lib/site.ts only. */
import { site } from "@/lib/site";

/**
 * A string is a paragraph; { list } a bullet list; { link } a paragraph with one inline link;
 * { contact } the contact block (with a named person when `person` is set).
 */
export type LegalBlock =
  | string
  | { list: string[] }
  | { link: { before: string; label: string; href: string; after: string } }
  | { contact: true; person?: { name: string; role: string } };

export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };

export type LegalDoc = {
  eyebrow: string;
  title: string;
  updated: string;
  tocLabel: string;
  jumpLabel: string;
  sections: LegalSection[];
};

const a = site.address;
export const fullAddress = `${a.street}, ${a.city}, ${a.region} ${a.postalCode}`;
