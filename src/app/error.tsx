"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] Unexpected application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center px-5 sm:px-8 lg:px-10">
        <BrandLogo />
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8">
        <div className="relative w-full max-w-xl overflow-hidden rounded-[2.25rem] border border-line bg-white px-6 py-12 text-center shadow-card sm:px-12 sm:py-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-coral/15"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rotate-12 rounded-[4rem] bg-orange/15"
          />

          <div className="relative z-10">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-coral-soft text-coral">
              <AlertTriangle className="h-7 w-7" aria-hidden />
            </span>
            <p className="mt-6 font-display text-[0.7rem] font-bold uppercase tracking-[0.22em] text-coral">
              Something went wrong
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-[2.5rem]">
              We dropped a basket on the way.
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[0.98rem] leading-relaxed text-muted">
              An unexpected error interrupted this page. Your cart and account are safe —
              try loading this page again, or head back to the storefront.
            </p>
            {error.digest ? (
              <p className="mx-auto mt-3 inline-block rounded-full bg-cream px-3 py-1 text-[0.7rem] font-semibold text-muted">
                Reference: {error.digest}
              </p>
            ) : null}

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={reset}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep sm:w-auto"
              >
                <RefreshCw className="h-4 w-4" aria-hidden />
                Try again
              </button>
              <Link
                href="/"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-forest/15 bg-white px-6 py-3.5 text-sm font-semibold text-forest transition-all hover:-translate-y-0.5 hover:border-forest/30 hover:bg-fresh-soft sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
