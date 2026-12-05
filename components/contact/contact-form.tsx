"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Field, fieldError, fieldInput, fieldSelect, PhonePrefix, PrivacyLink } from "@/components/forms/fields";
import { buttonVariants } from "@/components/ui/button";
import { useSite } from "@/components/site/site-settings";
import { contactForm } from "@/lib/content/contact";
import { cn } from "@/lib/utils";
import { isEmail, isIndianMobile, toPhoneDigits } from "@/lib/validation";

const f = contactForm;

type Values = { name: string; phone: string; email: string; location: string; interest: string; message: string; consent: boolean };
type Errors = Partial<Record<keyof Values, string>>;

const empty: Values = { name: "", phone: "", email: "", location: "", interest: f.interests[0], message: "", consent: false };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = f.errors.name;
  if (!isIndianMobile(v.phone)) e.phone = f.errors.phone;
  if (v.email.trim() && !isEmail(v.email)) e.email = f.errors.email;
  if (!v.message.trim()) e.message = f.errors.message;
  if (!v.consent) e.consent = f.errors.consent;
  return e;
}

/** The WhatsApp message: one detail per line, empty optional fields left out. */
function buildMessage(v: Values) {
  const lines = [
    `Name: ${v.name.trim()}`,
    `Phone: +91 ${v.phone}`,
    v.email.trim() && `Email: ${v.email.trim()}`,
    v.location.trim() && `Location: ${v.location.trim()}`,
    `Interested in: ${v.interest}`,
    `Message: ${v.message.trim()}`,
  ];
  return `Hi ABIS, I'd like to get in touch.\n\n${lines.filter(Boolean).join("\n")}`;
}

/**
 * /contact message form. On a valid submit it opens WhatsApp with the details and shows the
 * thank-you message in place of the form (prompts/015).
 * TODO: POST to /api/leads (Zod + Turnstile + rate limit) once the leads API exists.
 */
export function ContactForm() {
  const site = useSite();
  const [v, setV] = useState<Values>(empty);
  const [err, setErr] = useState<Errors>({});
  const [sentName, setSentName] = useState<string | null>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  const id = useId();

  useEffect(() => {
    if (sentName) thanksRef.current?.focus();
  }, [sentName]);

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((p) => ({ ...p, [k]: val }));
    setErr((p) => ({ ...p, [k]: undefined }));
  };

  const submit = () => {
    const e = validate(v);
    setErr(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    window.open(`${site.whatsappHref}?text=${encodeURIComponent(buildMessage(v))}`, "_blank", "noopener,noreferrer");
    setSentName(v.name.trim());
  };

  const describe = (k: keyof Values) => (err[k] ? `${id}-${k}-err` : undefined);
  const invalid = (k: keyof Values) => !!err[k] || undefined;

  if (sentName) {
    return (
      <div className="py-4 text-white">
        <span className="grid size-14 place-items-center rounded-full border border-gold/50 bg-gold/10 text-gold">
          <Check aria-hidden strokeWidth={1.5} className="size-7" />
        </span>
        <h2 ref={thanksRef} tabIndex={-1} className="mt-6 font-display text-[24px] leading-tight font-semibold outline-none lg:text-[28px]">
          {f.thanks(sentName)}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-[#c9ced3]">{f.thanksSub}</p>
        <Link href="/" className={cn(buttonVariants({ variant: "pill-light", size: "pill" }), "mt-8")}>
          Back to home
        </Link>
      </div>
    );
  }

  const errorList = Object.values(err).filter(Boolean);

  return (
    <form
      noValidate
      aria-labelledby={`${id}-title`}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <h2 id={`${id}-title`} className="font-display text-[22px] leading-tight font-semibold text-white lg:text-[26px]">
        {f.title}
      </h2>
      <p aria-live="assertive" className="sr-only">
        {errorList.join(" ")}
      </p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <Field id={`${id}-name`} labelText={f.name} error={err.name}>
          <input
            id={`${id}-name`}
            data-field="name"
            className={fieldInput}
            value={v.name}
            onChange={(e) => set("name", e.target.value)}
            autoComplete="name"
            aria-invalid={invalid("name")}
            aria-describedby={describe("name")}
            required
          />
        </Field>
        <Field id={`${id}-phone`} labelText={f.phone} error={err.phone}>
          <div className="flex">
            <PhonePrefix />
            <input
              id={`${id}-phone`}
              data-field="phone"
              className={cn(fieldInput, "rounded-l-none")}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={v.phone}
              onChange={(e) => set("phone", toPhoneDigits(e.target.value))}
              autoComplete="tel-national"
              aria-invalid={invalid("phone")}
              aria-describedby={describe("phone")}
              required
            />
          </div>
        </Field>
        <Field id={`${id}-email`} labelText={f.email} error={err.email}>
          <input
            id={`${id}-email`}
            data-field="email"
            className={fieldInput}
            type="email"
            value={v.email}
            onChange={(e) => set("email", e.target.value)}
            autoComplete="email"
            aria-invalid={invalid("email")}
            aria-describedby={describe("email")}
          />
        </Field>
        <Field id={`${id}-location`} labelText={f.location}>
          <input
            id={`${id}-location`}
            className={fieldInput}
            value={v.location}
            onChange={(e) => set("location", e.target.value)}
            placeholder={f.locationPlaceholder}
            autoComplete="address-level2"
          />
        </Field>
        <div className="sm:col-span-2">
          <Field id={`${id}-interest`} labelText={f.interest}>
            <select
              id={`${id}-interest`}
              className={cn(fieldInput, fieldSelect)}
              value={v.interest}
              onChange={(e) => set("interest", e.target.value)}
            >
              {f.interests.map((o) => (
                <option key={o} value={o} className="bg-[#121416]">
                  {o}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field id={`${id}-message`} labelText={f.message} error={err.message}>
            <textarea
              id={`${id}-message`}
              data-field="message"
              rows={4}
              className={cn(fieldInput, "h-auto resize-y py-3 leading-relaxed")}
              value={v.message}
              onChange={(e) => set("message", e.target.value)}
              placeholder={f.messagePlaceholder}
              aria-invalid={invalid("message")}
              aria-describedby={describe("message")}
              required
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base text-[#d4d8dc]">
            <input
              type="checkbox"
              data-field="consent"
              checked={v.consent}
              onChange={(e) => set("consent", e.target.checked)}
              aria-invalid={invalid("consent")}
              aria-describedby={describe("consent")}
              className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#cfa548]"
              required
            />
            <span>
              {f.consent}
              <PrivacyLink />
            </span>
          </label>
          {err.consent && (
            <p id={`${id}-consent-err`} className={fieldError}>
              {err.consent}
            </p>
          )}
        </div>
      </div>

      <button type="submit" className={cn(buttonVariants({ variant: "pill-light", size: "pill" }), "mt-8 w-full sm:w-auto")}>
        {f.submit}
        <ArrowRight aria-hidden strokeWidth={1.5} />
      </button>
    </form>
  );
}
