import Link from "next/link";
import { ArrowLeft, Compass, ShoppingBasket } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center px-5 sm:px-8 lg:px-10">
        <BrandLogo />
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8">
        <div className="relative w-full max-w-xl overflow-hidden rounded-[2.25rem] border border-line bg-white px-6 py-12 text-center shadow-card sm:px-12 sm:py-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-orange/15"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rotate-12 rounded-[4rem] bg-fresh/15"
          />

          <div className="relative z-10">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-forest text-orange">
              <ShoppingBasket className="h-7 w-7" aria-hidden />
            </span>
            <p className="mt-6 font-display text-[0.7rem] font-bold uppercase tracking-[0.22em] text-forest-soft">
              Error 404
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-[2.6rem]">
              This aisle doesn&apos;t exist yet.
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[0.98rem] leading-relaxed text-muted">
              The page you&apos;re looking for may have moved, or it&apos;s part
              of a GreenBasket feature that hasn&apos;t opened yet. Let&apos;s
              get you back to the fresh stuff.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Back to home
              </Link>
              <Link
                href="/#categories"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-forest/15 bg-white px-6 py-3.5 text-sm font-semibold text-forest transition-all hover:-translate-y-0.5 hover:border-forest/30 hover:bg-fresh-soft sm:w-auto"
              >
                <Compass className="h-4 w-4" aria-hidden />
                Browse categories
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
