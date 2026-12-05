import type { Metadata } from "next";
import "./globals.css";
import { NotFoundBody } from "@/components/site/not-found-body";
import { fontVariables } from "@/lib/fonts";
import { cn } from "@/lib/utils";

/**
 * 404 for URLs that match no route. The app has two root layouts ((site) and (studio)), so this page
 * is self contained: it loads the global styles and fonts itself, and sets the dark mode the site
 * always uses.
 */
export const metadata: Metadata = {
  title: "Page not found | The ABIS Architects",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" data-mode="dark" className={cn("antialiased", fontVariables)}>
      <body className="min-h-svh">
        <NotFoundBody />
      </body>
    </html>
  );
}
