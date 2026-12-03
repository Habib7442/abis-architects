"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, CircleCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { estimate } from "@/lib/content/estimate";
import { cn } from "@/lib/utils";

const { steps, errors } = estimate;
const TOTAL = 5;

type Answers = {
  need: string;
  type: string;
  location: string;
  size: string;
  unit: string;
  floors: string;
  start: string;
  name: string;
  phone: string;
  message: string;
  consent: boolean;
};

const empty: Answers = {
  need: "",
  type: "",
  location: "",
  size: "",
  unit: steps.plot.units[0],
  floors: "",
  start: "",
  name: "",
  phone: "",
  message: "",
  consent: false,
};

type Errors = Partial<Record<keyof Answers, string>>;

/** Errors for one step; empty object = step is valid. */
function validate(step: number, a: Answers): Errors {
  const e: Errors = {};
  if (step === 1 && !a.need) e.need = errors.choose;
  if (step === 2 && !a.type) e.type = errors.choose;
  if (step === 3) {
    if (!a.location.trim()) e.location = errors.location;
    if (a.size.trim() && !(Number(a.size) > 0)) e.size = errors.size;
  }
  if (step === 4 && !a.start) e.start = errors.choose;
  if (step === 5) {
    if (!a.name.trim()) e.name = errors.name;
    if (!/^[6-9]\d{9}$/.test(a.phone)) e.phone = errors.phone;
    if (!a.consent) e.consent = errors.consent;
  }
  return e;
}

/** The WhatsApp message: one answer per line, empty optional answers left out. */
function buildMessage(a: Answers) {
  const lines = [
    `Name: ${a.name.trim()}`,
    `Phone: +91 ${a.phone}`,
    `Need: ${a.need}`,
    `Building: ${a.type}`,
    `Location: ${a.location.trim()}`,
    a.size.trim() && `Plot size: ${a.size.trim()} ${a.unit}`,
    a.floors && `Floors: ${a.floors}`,
    `Start: ${a.start}`,
    a.message.trim() && `Message: ${a.message.trim()}`,
  ];
  return `Hi ABIS, I'd like a free estimate.\n\n${lines.filter(Boolean).join("\n")}`;
}

/* ------------------------------------------------------------------ Shared styles */

const label = "block font-sub text-[13px] font-bold tracking-[0.04em] text-white";
const input =
  "h-12 w-full rounded-sm border border-white/15 bg-black/40 px-4 text-base text-white placeholder:text-[#8a9096] outline-none transition-colors focus:border-gold aria-invalid:border-[#f87171]";
const errorText = "mt-2 text-sm text-[#f87171]";

/**
 * /estimate enquiry: 5 steps, one at a time, then "Send on WhatsApp" opens wa.me with the
 * answers and the thank-you screen replaces the form. No server call yet (prompts/014).
 * TODO: POST the answers to /api/leads (Zod + Turnstile + rate limit) once the leads API exists.
 */
export function EstimateForm() {
  const [step, setStep] = useState(1);
  const [a, setA] = useState<Answers>(empty);
  const [err, setErr] = useState<Errors>({});
  const [sentName, setSentName] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const id = useId();

  // Move focus to the new step's heading (not on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, sentName]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => {
    setA((prev) => ({ ...prev, [k]: v }));
    setErr((prev) => ({ ...prev, [k]: undefined }));
  };

  const next = () => {
    const e = validate(step, a);
    setErr(e);
    if (Object.keys(e).length) {
      // Focus the first invalid field so keyboard and screen-reader users land on it.
      const first = Object.keys(e)[0];
      document.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    if (step < TOTAL) {
      setStep(step + 1);
      return;
    }
    const url = `${estimate.whatsappTo}?text=${encodeURIComponent(buildMessage(a))}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setSentName(a.name.trim());
  };

  const back = () => {
    setErr({});
    setStep((s) => Math.max(1, s - 1));
  };

  const errorList = Object.values(err).filter(Boolean);

  if (sentName) {
    return (
      <div className="flex flex-1 flex-col items-start justify-center py-6 text-white">
        <span className="grid size-14 place-items-center rounded-full border border-gold/50 bg-gold/10 text-gold">
          <Check aria-hidden strokeWidth={1.5} className="size-7" />
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="mt-6 type-h2 text-white outline-none">
          {estimate.thanks(sentName)}
        </h2>
        <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-[#c9ced3]">{estimate.thanksSub}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className={buttonVariants({ variant: "pill-light", size: "pill" })}>
            Back to home
          </Link>
          <Link href="/projects" className={cn(buttonVariants({ variant: "secondary-dark", size: "pill" }), "rounded-full")}>
            See our projects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      {/* Progress */}
      <div className="flex items-center justify-between font-sub text-xs font-bold tracking-[0.08em] text-[#a3a8a4] uppercase">
        <span>
          Step {step} of {TOTAL}
        </span>
        <span aria-hidden className="text-gold">
          {Math.round((step / TOTAL) * 100)}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Form progress"
        aria-valuemin={1}
        aria-valuemax={TOTAL}
        aria-valuenow={step}
        aria-valuetext={`Step ${step} of ${TOTAL}`}
        className="mt-3 h-0.5 overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full origin-left bg-gold transition-transform duration-500 ease-arch motion-reduce:transition-none"
          style={{ transform: `scaleX(${step / TOTAL})` }}
        />
      </div>

      {/* Errors announced to screen readers */}
      <p aria-live="assertive" className="sr-only">
        {errorList.length ? errorList.join(" ") : ""}
      </p>

      <div className="mt-8">
        {step === 1 && (
          <Choice
            headingRef={headingRef}
            title={steps.need.title}
            name={`${id}-need`}
            field="need"
            options={steps.need.options}
            value={a.need}
            error={err.need}
            onChange={(v) => set("need", v)}
          />
        )}
        {step === 2 && (
          <Choice
            headingRef={headingRef}
            title={steps.type.title}
            name={`${id}-type`}
            field="type"
            options={steps.type.options}
            value={a.type}
            error={err.type}
            onChange={(v) => set("type", v)}
          />
        )}
        {step === 3 && (
          <fieldset>
            <StepTitle headingRef={headingRef}>{steps.plot.title}</StepTitle>
            <div className="mt-6 grid gap-5">
              <Field id={`${id}-location`} labelText={steps.plot.location.label} error={err.location}>
                <input
                  id={`${id}-location`}
                  data-field="location"
                  className={input}
                  value={a.location}
                  onChange={(e) => set("location", e.target.value)}
                  placeholder={steps.plot.location.placeholder}
                  autoComplete="address-level2"
                  aria-invalid={!!err.location || undefined}
                  aria-describedby={err.location ? `${id}-location-err` : undefined}
                  required
                />
              </Field>
              <Field id={`${id}-size`} labelText={steps.plot.size.label} error={err.size}>
                <div className="flex gap-2">
                  <input
                    id={`${id}-size`}
                    data-field="size"
                    className={input}
                    inputMode="decimal"
                    value={a.size}
                    onChange={(e) => set("size", e.target.value.replace(/[^\d.]/g, ""))}
                    placeholder={steps.plot.size.placeholder}
                    aria-invalid={!!err.size || undefined}
                    aria-describedby={err.size ? `${id}-size-err` : undefined}
                  />
                  <select
                    aria-label="Plot size unit"
                    className={cn(input, "w-32 shrink-0 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%23cfa548%22 stroke-width=%221.5%22><path d=%22m4 6 4 4 4-4%22/></svg>')] bg-position-[right_12px_center] bg-no-repeat pr-9")}
                    value={a.unit}
                    onChange={(e) => set("unit", e.target.value)}
                  >
                    {steps.plot.units.map((u) => (
                      <option key={u} value={u} className="bg-[#121416]">
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>
              <fieldset>
                <legend className={label}>{steps.plot.floors.label}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {steps.plot.floors.options.map((f) => (
                    <label key={f} className="relative cursor-pointer">
                      <input
                        type="radio"
                        name={`${id}-floors`}
                        value={f}
                        checked={a.floors === f}
                        onChange={() => set("floors", f)}
                        className="peer sr-only"
                      />
                      <span className="flex h-12 min-w-[64px] items-center justify-center rounded-sm border border-white/12 bg-white/[0.03] px-4 font-sub text-sm font-bold text-white transition-colors peer-checked:border-gold peer-checked:bg-gold/10 peer-checked:text-gold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus) hover:border-white/30">
                        {f}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          </fieldset>
        )}
        {step === 4 && (
          <Choice
            headingRef={headingRef}
            title={steps.start.title}
            name={`${id}-start`}
            field="start"
            options={steps.start.options}
            value={a.start}
            error={err.start}
            onChange={(v) => set("start", v)}
          />
        )}
        {step === 5 && (
          <fieldset>
            <StepTitle headingRef={headingRef}>{steps.details.title}</StepTitle>
            <div className="mt-6 grid gap-5">
              <Field id={`${id}-name`} labelText={steps.details.name.label} error={err.name}>
                <input
                  id={`${id}-name`}
                  data-field="name"
                  className={input}
                  value={a.name}
                  onChange={(e) => set("name", e.target.value)}
                  autoComplete="name"
                  aria-invalid={!!err.name || undefined}
                  aria-describedby={err.name ? `${id}-name-err` : undefined}
                  required
                />
              </Field>
              <Field id={`${id}-phone`} labelText={steps.details.phone.label} error={err.phone}>
                <div className="flex">
                  <span className="flex h-12 items-center rounded-l-sm border border-r-0 border-white/15 bg-white/[0.06] px-3.5 text-base text-[#c9ced3]">
                    +91
                  </span>
                  <input
                    id={`${id}-phone`}
                    data-field="phone"
                    className={cn(input, "rounded-l-none")}
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={a.phone}
                    onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                    autoComplete="tel-national"
                    aria-invalid={!!err.phone || undefined}
                    aria-describedby={err.phone ? `${id}-phone-err` : undefined}
                    required
                  />
                </div>
              </Field>
              <Field id={`${id}-message`} labelText={steps.details.message.label}>
                <textarea
                  id={`${id}-message`}
                  className={cn(input, "h-auto min-h-[104px] resize-y py-3 leading-relaxed")}
                  value={a.message}
                  onChange={(e) => set("message", e.target.value)}
                  placeholder={steps.details.message.placeholder}
                  rows={3}
                />
              </Field>
              <div>
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base text-[#d4d8dc]">
                  <input
                    type="checkbox"
                    data-field="consent"
                    checked={a.consent}
                    onChange={(e) => set("consent", e.target.checked)}
                    aria-invalid={!!err.consent || undefined}
                    aria-describedby={err.consent ? `${id}-consent-err` : undefined}
                    className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#cfa548]"
                    required
                  />
                  {steps.details.consent}
                </label>
                {err.consent && (
                  <p id={`${id}-consent-err`} className={errorText}>
                    {err.consent}
                  </p>
                )}
              </div>
            </div>
          </fieldset>
        )}
      </div>

      {/* Back / Next: stacked full width on phones (big tap targets, never wider than the card) */}
      <div className="mt-auto flex flex-col-reverse gap-3 pt-10 sm:flex-row sm:items-center sm:justify-between">
        {step > 1 ? (
          <button
            type="button"
            onClick={back}
            className={cn(buttonVariants({ variant: "secondary-dark", size: "pill" }), "w-full rounded-full sm:w-auto")}
          >
            <ArrowLeft aria-hidden strokeWidth={1.5} />
            Back
          </button>
        ) : (
          <span className="hidden sm:block" />
        )}
        <button
          type="submit"
          className={cn(
            buttonVariants({ variant: step === TOTAL ? "whatsapp" : "pill-light", size: "pill" }),
            "w-full rounded-full sm:w-auto",
          )}
        >
          {step === TOTAL ? estimate.submit : "Next"}
          <ArrowRight aria-hidden strokeWidth={1.5} />
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ Pieces */

function StepTitle({ children, headingRef }: { children: ReactNode; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <legend className="contents">
      <h2 ref={headingRef} tabIndex={-1} className="font-display text-[22px] leading-tight font-semibold text-white outline-none lg:text-[26px]">
        {children}
      </h2>
    </legend>
  );
}

function Field({ id, labelText, error, children }: { id: string; labelText: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {labelText}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-err`} className={errorText}>
          {error}
        </p>
      )}
    </div>
  );
}

/** One-of-many choice as big tap cards: native radios, so arrow keys and Space work. */
function Choice({
  headingRef,
  title,
  name,
  field,
  options,
  value,
  error,
  onChange,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  title: string;
  name: string;
  field: string;
  options: string[];
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-err` : undefined}>
      <StepTitle headingRef={headingRef}>{title}</StepTitle>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {options.map((o, i) => (
          <label key={o} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o}
              checked={value === o}
              onChange={() => onChange(o)}
              // The first radio takes focus when the step has an error.
              data-field={i === 0 ? field : undefined}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex min-h-14 items-center justify-between gap-3 rounded-sm border bg-white/[0.03] px-4 py-3 text-base text-white backdrop-blur-sm transition-colors hover:border-white/30",
                "peer-checked:border-gold peer-checked:bg-gold/10",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus)",
                error ? "border-[#f87171]/60" : "border-white/12",
              )}
            >
              {o}
              <CircleCheck
                aria-hidden
                strokeWidth={1.5}
                className={cn("size-5 shrink-0 text-gold transition-opacity", value === o ? "opacity-100" : "opacity-0")}
              />
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-err`} className={errorText}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
