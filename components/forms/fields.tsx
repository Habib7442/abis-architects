import Link from "next/link";
import type { ReactNode } from "react";

/** Shared dark form styles (/estimate, /contact): 48px inputs, gold border on focus, red on error. */
export const fieldLabel = "block font-sub text-[13px] font-bold tracking-[0.04em] text-white";
export const fieldInput =
  "h-12 w-full rounded-sm border border-white/15 bg-black/40 px-4 text-base text-white placeholder:text-[#8a9096] outline-none transition-colors focus:border-gold aria-invalid:border-[#f87171]";
export const fieldError = "mt-2 text-sm text-[#f87171]";
/** Native <select> with a gold chevron. */
export const fieldSelect =
  "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%23cfa548%22 stroke-width=%221.5%22><path d=%22m4 6 4 4 4-4%22/></svg>')] bg-position-[right_12px_center] bg-no-repeat pr-9";

/** Label + control + error. The error's id is `${id}-err`; point the control's aria-describedby at it. */
export function Field({ id, labelText, error, children }: { id: string; labelText: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {labelText}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-err`} className={fieldError}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Fixed +91 prefix in front of the phone input. */
export function PhonePrefix() {
  return (
    <span className="flex h-12 items-center rounded-l-sm border border-r-0 border-white/15 bg-white/[0.06] px-3.5 text-base text-[#c9ced3]">
      +91
    </span>
  );
}

/** Link to /privacy after the consent text on every form. */
export function PrivacyLink() {
  return (
    <>
      {" "}
      See our{" "}
      <Link href="/privacy" className="text-gold underline underline-offset-4 hover:no-underline">
        Privacy Policy
      </Link>
      .
    </>
  );
}
