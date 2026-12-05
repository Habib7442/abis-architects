/**
 * Root layout for the embedded Sanity Studio (spec 0001, AC-1): a bare html and body with no site
 * chrome (header, footer, mobile action bar, WhatsApp button, smooth scroll). Moving between /studio
 * and the site is a full page load, because they have different root layouts.
 */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
