"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  LayoutDashboard,
  Leaf,
  ShoppingBasket,
  Sparkles,
  Store,
  Tag,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/auth";

type HeroStat = {
  icon: LucideIcon;
  value: string;
  label: string;
};

type HeroSlide = {
  id: string;
  eyebrow: string;
  eyebrowIcon: LucideIcon;
  line1: string;
  highlight: string;
  line2: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
  badge: string;
  statTop: HeroStat;
  statBottom: HeroStat;
};

const slides: HeroSlide[] = [
  {
    id: "farm",
    eyebrow: "Fresh from local stores",
    eyebrowIcon: Leaf,
    line1: "Fresh groceries,",
    highlight: "thoughtfully",
    line2: "delivered.",
    description:
      "Hand-picked greens, seasonal fruits and daily essentials from neighbourhood stores — gathered in one basket and delivered fresh to your doorstep.",
    ctaLabel: "Shop now",
    ctaHref: "/shop",
    image: "/images/hero-1.jpg",
    imageAlt:
      "A colourful overhead spread of fresh market vegetables, herbs and citrus",
    badge: "100% fresh promise",
    statTop: {
      icon: Clock3,
      value: "60 min",
      label: "Average doorstep delivery",
    },
    statBottom: {
      icon: Leaf,
      value: "Picked today",
      label: "From stores around the corner",
    },
  },
  {
    id: "local",
    eyebrow: "One basket, many aisles",
    eyebrowIcon: Store,
    line1: "Your local",
    highlight: "market,",
    line2: "now online.",
    description:
      "Shop independent grocers, bakeries and dairies you already love — with one checkout, one delivery and no app-hopping.",
    ctaLabel: "Shop now",
    ctaHref: "/shop",
    image: "/images/hero-2.jpg",
    imageAlt:
      "A shopper carrying a mesh bag of fresh leafy greens in a neighbourhood grocery store",
    badge: "Shop local",
    statTop: {
      icon: Store,
      value: "Local stores",
      label: "Independent shops you love",
    },
    statBottom: {
      icon: ShoppingBasket,
      value: "1 basket",
      label: "One checkout, one delivery",
    },
  },
  {
    id: "season",
    eyebrow: "Season's best offers",
    eyebrowIcon: Tag,
    line1: "Eat fresh,",
    highlight: "save more,",
    line2: "every week.",
    description:
      "Seasonal fruit boxes, crisp salad greens and pantry staples at friendly prices — plus free delivery on baskets over ৳1,000.",
    ctaLabel: "Shop now",
    ctaHref: "/shop?offers=1",
    image: "/images/hero-3.jpg",
    imageAlt:
      "A bright flat-lay of seasonal fruits including papaya, citrus, avocado and kiwi",
    badge: "Season's best",
    statTop: {
      icon: Truck,
      value: "Free delivery",
      label: "On baskets over ৳1,000",
    },
    statBottom: {
      icon: Tag,
      value: "Weekly offers",
      label: "Seasonal picks at friendly prices",
    },
  },
];

const heroPromises = ["Freshness guaranteed", "Same-day delivery", "Cash or card"];

const AUTOPLAY_MS = 4000;

export function HeroSlider() {
  const reduceMotion = useReducedMotion();
  const { data: session, isPending } = authClient.useSession();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const current = slides[active] ?? slides[0];

  const goTo = useCallback(
    (index: number) => {
      setActive(((index % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (paused || reduceMotion) return;

    const timer = window.setTimeout(() => {
      setActive((index) => (index + 1) % count);
    }, AUTOPLAY_MS);

    return () => window.clearTimeout(timer);
  }, [active, paused, reduceMotion, count]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="GreenBasket highlights"
      className="relative overflow-hidden bg-gradient-to-br from-cream via-fresh-soft/35 to-orange-soft/40"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-28 top-16 h-72 w-72 rounded-full bg-fresh/10" />
        <div className="absolute -right-24 top-1/3 h-80 w-80 rotate-12 rounded-[6rem] bg-orange/10" />
        <div className="absolute bottom-8 left-[44%] hidden h-16 w-16 rotate-12 rounded-2xl bg-coral/10 lg:block" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-5 pb-14 pt-9 sm:px-8 sm:pb-16 sm:pt-12 md:grid-cols-[1.04fr_0.96fr] md:gap-8 md:pb-20 md:pt-14 lg:gap-12 lg:px-10 lg:pb-24 lg:pt-16">
        <div className="flex flex-col">
          <div className="relative grid">
            {slides.map((slide, index) => {
              const isActive = index === active;
              const EyebrowIcon = slide.eyebrowIcon;

              return (
                <motion.div
                  key={slide.id}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: isActive || reduceMotion ? 0 : 12,
                  }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={`col-start-1 row-start-1 ${
                    isActive ? "" : "pointer-events-none select-none"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 rounded-full bg-fresh-soft px-4 py-2 text-[0.68rem] font-bold uppercase tracking-[0.17em] text-forest">
                    <EyebrowIcon className="h-3.5 w-3.5" aria-hidden />
                    {slide.eyebrow}
                  </span>

                  <h1 className="mt-5 font-display text-[2.35rem] font-extrabold leading-[1.03] tracking-[-0.045em] text-forest min-[400px]:text-[2.7rem] sm:text-[3.3rem] md:text-[2.45rem] lg:text-[3.15rem] xl:text-[4.2rem]">
                    <span className="block">{slide.line1}</span>
                    <span className="relative mt-1 block w-fit">
                      <span className="relative z-10">{slide.highlight}</span>
                      <span
                        aria-hidden
                        className="absolute bottom-1 left-0 h-2.5 w-full -rotate-1 rounded-full bg-orange/80 sm:bottom-2 sm:h-3.5 xl:h-4"
                      />
                    </span>
                    <span className="block">{slide.line2}</span>
                  </h1>

                  <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-muted sm:text-lg">
                    {slide.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-7 flex flex-col items-stretch gap-3 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center">
            {isPending ? (
              <>
                <span
                  aria-hidden
                  className="h-12 w-48 animate-pulse rounded-full bg-cream-deep"
                />
                <span
                  aria-hidden
                  className="h-12 w-28 animate-pulse rounded-full bg-cream-deep"
                />
              </>
            ) : (
              <>
                <Link
                  key={current.id}
                  href={current.ctaHref}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep min-[420px]:w-auto"
                >
                  <ShoppingBasket className="h-4 w-4" aria-hidden />
                  {current.ctaLabel}
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
                {session ? (
                  <Link
                    href={dashboardPath(session.user.role)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-forest/15 bg-white px-5 py-3.5 text-sm font-semibold text-forest transition-all hover:-translate-y-0.5 hover:border-forest/30 hover:bg-fresh-soft min-[420px]:w-auto"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden />
                    Go to your dashboard
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-forest/15 bg-white px-5 py-3.5 text-sm font-semibold text-forest transition-all hover:-translate-y-0.5 hover:border-forest/30 hover:bg-fresh-soft min-[420px]:w-auto"
                  >
                    Create your account
                  </Link>
                )}
              </>
            )}
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.82rem] font-medium text-muted">
            {heroPromises.map((promise) => (
              <li key={promise} className="inline-flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-fresh-soft text-forest">
                  <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                </span>
                {promise}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goTo(active - 1)}
                aria-label="Previous slide"
                className="grid h-11 w-11 place-items-center rounded-full border border-forest/15 bg-white text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => goTo(active + 1)}
                aria-label="Next slide"
                className="grid h-11 w-11 place-items-center rounded-full border border-forest/15 bg-white text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
              >
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Go to slide ${index + 1}: ${slide.eyebrow}`}
                  aria-current={index === active ? "true" : undefined}
                  className="group px-1 py-3"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      index === active
                        ? "w-8 bg-forest"
                        : "w-4 bg-forest/20 group-hover:bg-forest/40"
                    }`}
                  />
                </button>
              ))}
            </div>

            <span className="font-display text-xs font-bold tracking-[0.18em] text-muted">
              0{active + 1} <span className="text-muted/50">/ 0{count}</span>
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[30rem] lg:max-w-none">
          <div
            aria-hidden
            className="absolute -right-4 -top-4 h-28 w-28 rounded-[2rem] bg-orange sm:-right-5 sm:-top-5 sm:h-40 sm:w-40"
          />
          <div
            aria-hidden
            className="absolute -bottom-5 -left-5 h-32 w-32 rounded-full bg-fresh/25 sm:-bottom-7 sm:-left-7 sm:h-44 sm:w-44"
          />
          <div
            aria-hidden
            className="absolute -bottom-9 -left-8 hidden h-24 w-24 rounded-full border-[10px] border-forest/10 sm:block"
          />

          <div className="relative aspect-[4/4.55] overflow-hidden rounded-[2.25rem] border-[5px] border-white bg-cream-deep shadow-card sm:rounded-[2.85rem]">
            {slides.map((slide, index) => {
              const isActive = index === active;
              return (
                <motion.div
                  key={slide.id}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    scale: isActive ? 1 : reduceMotion ? 1 : 1.04,
                  }}
                  transition={{ duration: reduceMotion ? 0.01 : 0.5, ease: "easeOut" }}
                  aria-hidden={!isActive}
                  className="absolute inset-0"
                >
                  <Image
                    src={slide.image}
                    alt={isActive ? slide.imageAlt : ""}
                    fill
                    sizes="(min-width: 1024px) 45vw, (min-width: 640px) 70vw, 92vw"
                    preload={index === 0}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    className="object-cover"
                  />
                </motion.div>
              );
            })}

            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-forest-deep/35 to-transparent"
            />

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`badge-${current.id}`}
                initial={reduceMotion ? false : { opacity: 0, y: -6, rotate: 4 }}
                animate={{ opacity: 1, y: 0, rotate: 6 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="absolute right-4 top-4 z-20 hidden items-center gap-1.5 rounded-2xl bg-orange px-3.5 py-2 text-xs font-bold text-forest-deep shadow-soft sm:right-5 sm:top-5 lg:inline-flex"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {current.badge}
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`top-${current.id}`}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="absolute left-3 top-3 z-20 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/95 p-2.5 pr-4 shadow-card sm:left-5 sm:top-5 sm:p-3 sm:pr-5"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-fresh-soft text-forest">
                  <current.statTop.icon className="h-4.5 w-4.5" aria-hidden />
                </span>
                <span>
                  <span className="block font-display text-sm font-extrabold tracking-[-0.02em] text-forest sm:text-base">
                    {current.statTop.value}
                  </span>
                  <span className="block max-w-[9.5rem] text-[0.68rem] leading-snug text-muted sm:max-w-[11rem] sm:text-xs">
                    {current.statTop.label}
                  </span>
                </span>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`bottom-${current.id}`}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="absolute bottom-3 right-3 z-20 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/95 p-2.5 pr-4 shadow-card sm:bottom-5 sm:right-5 sm:p-3 sm:pr-5"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-soft text-forest">
                  <current.statBottom.icon className="h-4.5 w-4.5" aria-hidden />
                </span>
                <span>
                  <span className="block font-display text-sm font-extrabold tracking-[-0.02em] text-forest sm:text-base">
                    {current.statBottom.value}
                  </span>
                  <span className="block max-w-[9.5rem] text-[0.68rem] leading-snug text-muted sm:max-w-[11rem] sm:text-xs">
                    {current.statBottom.label}
                  </span>
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="sr-only" aria-live="polite">
            Slide {active + 1} of {count}: {current.eyebrow}
          </p>
        </div>
      </div>
    </section>
  );
}
