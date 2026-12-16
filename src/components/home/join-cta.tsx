"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, LayoutDashboard } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/auth";

export function JoinCTA() {
  const { data: session } = authClient.useSession();

  return (
    <section aria-labelledby="join-heading" className="bg-cream pb-16 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-orange px-6 py-11 text-forest-deep sm:rounded-[2.75rem] sm:px-10 sm:py-14 lg:px-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cream/25"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-56 rotate-12 rounded-[5rem] bg-forest/10"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute right-10 top-10 hidden h-14 w-14 rotate-12 rounded-2xl border-4 border-forest/15 lg:block"
          />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-forest-deep/70">
                Join GreenBasket
              </span>
              <h2
                id="join-heading"
                className="mt-3 font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.035em] text-forest-deep sm:text-4xl lg:text-[2.9rem]"
              >
                Your next fresh basket is a click away.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-forest-deep/80 sm:text-base">
                Create a free account to shop local, track deliveries and get
                personalised grocery help — all in one thoughtful place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
              {session ? (
                <Link
                  href={dashboardPath(session.user.role)}
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden />
                  Go to your dashboard
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep"
                  >
                    Create free account
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-full bg-cream px-6 py-3.5 text-sm font-semibold text-forest transition-all hover:-translate-y-0.5 hover:bg-white"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
