import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getSite } from "@/sanity/lib/queries";

/** The 404 message, shared by app/(site)/not-found.tsx and app/global-not-found.tsx.
 * The phone comes from the Sanity settings. */
export async function NotFoundBody() {
  const site = await getSite();
  return (
    <main className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-start justify-center gap-6 px-5 py-24">
      <p className="font-sub text-[13px] font-bold tracking-[0.12em] text-gold uppercase">Page not found</p>
      <h1 className="font-display text-3xl text-white md:text-4xl">We couldn&apos;t find that page.</h1>
      <p className="text-base text-white/75">
        It may have moved. Head back home, or call us on{" "}
        <a href={site.phoneHref} className="text-gold underline-offset-4 hover:underline">
          {site.phoneDisplay}
        </a>
        .
      </p>
      <Link href="/" className={buttonVariants({ variant: "gold" })}>
        Back to home
      </Link>
    </main>
  );
}
