"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Blocks,
  Check,
  Database,
  Leaf,
  Palette,
  Server,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { SystemStatus } from "./system-status";

const palette = [
  { name: "Forest Green", hex: "#174D36", swatch: "bg-forest" },
  { name: "Fresh Green", hex: "#70B744", swatch: "bg-fresh" },
  { name: "Orange", hex: "#F5A623", swatch: "bg-orange" },
  { name: "Coral", hex: "#F27657", swatch: "bg-coral" },
  { name: "Warm Cream", hex: "#FFF9ED", swatch: "border border-line bg-cream" },
];

const pillars = [
  {
    icon: Palette,
    title: "Brand foundation",
    description:
      "GreenBasket colours, Plus Jakarta Sans + Inter typography, spacing, and reusable UI tokens are wired in from day one.",
    tone: "bg-fresh-soft text-forest",
  },
  {
    icon: Server,
    title: "API foundation",
    description:
      "Express 5 with validation, security middleware, structured errors, and a live health endpoint ready for real features.",
    tone: "bg-orange-soft text-forest",
  },
  {
    icon: Database,
    title: "Data foundation",
    description:
      "Mongoose connects to MongoDB Atlas with automatic retries and clear health reporting, so every dashboard can trust real data.",
    tone: "bg-coral-soft text-forest",
  },
];

const stack = ["Next.js 16", "Express 5", "MongoDB Atlas", "Better Auth next"];

export function FoundationPreview() {
  const reduceMotion = useReducedMotion();

  const fadeUp = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.55, delay, ease: "easeOut" as const },
        };

  return (
    <div className="relative min-h-screen overflow-hidden bg-cream">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-24 top-24 h-72 w-72 rounded-full bg-orange/15 sm:h-96 sm:w-96" />
        <div className="absolute -left-24 top-[30rem] h-64 w-64 rotate-12 rounded-[5rem] bg-fresh/15" />
        <div className="absolute right-[10%] top-[36rem] hidden h-36 w-36 rounded-full bg-coral/15 lg:block" />
        <div className="absolute left-[42%] top-10 hidden h-16 w-16 rotate-12 rounded-2xl bg-orange/10 lg:block" />
      </div>

      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-6 sm:px-8 lg:px-10">
        <BrandLogo />
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[0.7rem] font-semibold tracking-wide text-forest sm:text-xs">
          <span className="h-2 w-2 rounded-full bg-fresh" aria-hidden />
          Milestone 1 · Foundation
        </span>
      </header>

      <main className="relative z-10">
        <section className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-20 pt-7 sm:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14 lg:px-10 lg:pb-28 lg:pt-12">
          <div>
            <motion.span
              {...fadeUp()}
              className="inline-flex items-center gap-2 rounded-full bg-fresh-soft px-4 py-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-forest"
            >
              <Leaf className="h-3.5 w-3.5" aria-hidden />
              Smart grocery marketplace
            </motion.span>

            <motion.h1
              {...fadeUp(0.07)}
              className="mt-6 font-display text-[2.75rem] font-extrabold leading-[1.03] tracking-[-0.045em] text-forest sm:text-6xl lg:text-[4.35rem]"
            >
              Fresh groceries,
              <span className="block w-fit">
                <span className="relative z-10">thoughtfully</span>
                <span
                  aria-hidden
                  className="absolute bottom-1.5 left-0 h-3 w-full -rotate-1 rounded-full bg-orange/70 sm:bottom-2 sm:h-4"
                />
              </span>
              delivered.
            </motion.h1>

            <motion.p
              {...fadeUp(0.14)}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
            >
              GreenBasket is taking shape — a marketplace connecting neighbourhood grocery
              stores with busy homes. This Milestone 1 preview shows the brand foundation and
              the live system underneath it.
            </motion.p>

            <motion.div {...fadeUp(0.21)} className="mt-8 flex flex-wrap items-center gap-3">
              <motion.a
                href="#foundation"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                className="group inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-colors hover:bg-forest-deep"
              >
                Explore the foundation
                <ArrowDownRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden
                />
              </motion.a>
              <motion.a
                href="#system-status"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                className="group inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-6 py-3.5 text-sm font-semibold text-forest transition-colors hover:border-forest/30 hover:bg-fresh-soft"
              >
                View live status
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </motion.a>
            </motion.div>

            <motion.ul
              {...fadeUp(0.28)}
              className="mt-9 flex flex-wrap gap-x-5 gap-y-2.5 text-sm text-muted"
              aria-label="Foundation stack"
            >
              {stack.map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-fresh-soft text-forest">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                  </span>
                  {item}
                </li>
              ))}
            </motion.ul>
          </div>

          <motion.aside {...fadeUp(0.16)} className="relative">
            <div
              aria-hidden
              className="absolute -right-2 -top-5 z-10 hidden rotate-6 items-center gap-2 rounded-2xl bg-orange px-3.5 py-2 text-xs font-bold text-forest-deep shadow-soft sm:inline-flex"
            >
              <Leaf className="h-3.5 w-3.5" aria-hidden />
              Built fresh
            </div>

            <div className="relative rounded-[2rem] border border-line bg-white p-5 shadow-card sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-muted">
                    Live foundation board
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-forest sm:text-[1.7rem]">
                    Real system. Real status.
                  </h2>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-coral-soft text-forest">
                  <Sparkles className="h-5 w-5" aria-hidden />
                </span>
              </div>

              <SystemStatus />

              <div className="my-6 h-px bg-line" aria-hidden />

              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-muted">
                  Colour palette
                </p>
                <span className="text-xs text-muted">5 brand tokens</span>
              </div>

              <ul className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                {palette.map((color) => (
                  <li
                    key={color.name}
                    className="flex items-center gap-3 rounded-2xl border border-line/80 bg-cream/60 px-3 py-2.5"
                  >
                    <span
                      aria-hidden
                      className={`h-8 w-8 shrink-0 rounded-xl ${color.swatch}`}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-ink">
                        {color.name}
                      </span>
                      <span className="block text-[0.65rem] font-medium uppercase tracking-[0.12em] text-muted">
                        {color.hex}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 rounded-2xl bg-forest px-5 py-4 text-cream">
                <p className="font-display text-[1.35rem] font-bold tracking-[-0.02em]">
                  Plus Jakarta Sans
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cream/80">
                  <span>Display &amp; headings</span>
                  <span className="h-1 w-1 rounded-full bg-orange" aria-hidden />
                  <span className="font-sans">Inter · Body copy</span>
                </div>
              </div>
            </div>
          </motion.aside>
        </section>

        <section id="foundation" className="relative scroll-mt-24 border-t border-line/80 bg-white/45">
          <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
            <motion.div {...fadeUp()} className="max-w-2xl">
              <span className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-forest-soft">
                What&apos;s growing
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.035em] text-forest sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
                A thoughtful base for a busy marketplace.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
                Milestone 1 keeps things clean: one design language, a reliable API shell, and a
                real database connection check before any feature is built on top.
              </p>
            </motion.div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {pillars.map((pillar, index) => {
                const Icon = pillar.icon;

                return (
                  <motion.article
                    key={pillar.title}
                    {...fadeUp(0.08 * index)}
                    whileHover={reduceMotion ? undefined : { y: -5 }}
                    className="group flex h-full flex-col rounded-[1.75rem] border border-line bg-cream p-6 shadow-soft sm:p-7"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`grid h-12 w-12 place-items-center rounded-2xl ${pillar.tone} transition-transform duration-300 group-hover:-rotate-6`}
                      >
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="font-display text-sm font-bold text-muted">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-bold tracking-[-0.02em] text-forest">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      {pillar.description}
                    </p>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-line/80 bg-cream">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p className="inline-flex items-center gap-2">
            <Blocks className="h-4 w-4 text-forest" aria-hidden />
            <span className="font-display font-bold text-forest">GreenBasket</span>
            <span aria-hidden>·</span>
            Smart Grocery Marketplace
          </p>
          <p className="text-xs sm:text-sm">
            Milestone 1 — Foundation · Next.js, Express &amp; MongoDB
          </p>
        </div>
      </footer>
    </div>
  );
}
