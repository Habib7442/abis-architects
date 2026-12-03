/** Shared browser-side checks for the enquiry forms (the server will repeat them with Zod). */

/** Indian mobile number: 10 digits starting 6 to 9 (the +91 prefix is fixed in the UI). */
export const isIndianMobile = (v: string) => /^[6-9]\d{9}$/.test(v);

/** Loose email check; the real test is whether we can reply. */
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** Keep digits only, max 10 (for the phone input). */
export const toPhoneDigits = (v: string) => v.replace(/\D/g, "").slice(0, 10);
