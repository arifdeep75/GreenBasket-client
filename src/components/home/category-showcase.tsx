"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, RefreshCw } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { fetchCategories, type CategoryOption } from "@/lib/products";

type CategoryVisual = {
  tag: string;
  blurb: string;
  image: string;
  alt: string;
};

const categoryVisuals: Record<string, CategoryVisual> = {
  "Fresh Vegetables": {
    tag: "Leafy & crisp",
    blurb: "Everyday greens, roots and salad staples.",
    image: "/images/cat-vegetables.jpg",
    alt: "Fresh cabbage, broccoli, eggplant and zucchini",
  },
  "Seasonal Fruits": {
    tag: "Sweet & ripe",
    blurb: "Local favourites and imported treats.",
    image: "/images/cat-fruits.jpg",
    alt: "A colourful platter of sliced seasonal fruits and berries",
  },
  "Dairy & Eggs": {
    tag: "Farm fresh",
    blurb: "Milk, yoghurt, cheese and fresh eggs.",
    image: "/images/cat-dairy.jpg",
    alt: "Milk and eggs on a bright kitchen table",
  },
  "Bakery & Breads": {
    tag: "Baked today",
    blurb: "Breads, buns and morning bakes.",
    image: "/images/cat-bakery.jpg",
    alt: "Rustic artisan bread loaves",
  },
  "Rice, Grains & Pulses": {
    tag: "Pantry heroes",
    blurb: "Rice, lentils, flour and whole grains.",
    image: "/images/cat-grains.jpg",
    alt: "A bowl of mixed rice and grains",
  },
  "Snacks & Pantry": {
    tag: "Quick bites",
    blurb: "Snacks and everyday pantry staples.",
    image: "/images/cat-pantry.jpg",
    alt: "Fresh cooking ingredients arranged on a table",
  },
  "Beverages & Juices": {
    tag: "Cool & refreshing",
    blurb: "Juices, tea, coffee and more.",
    image: "/images/cat-beverages.jpg",
    alt: "A refreshing lemon and mint drink",
  },
  "Oils, Sauces & Spreads": {
    tag: "Finishing touches",
    blurb: "Oils, sauces, spreads and dips.",
    image: "/images/cat-oils.jpg",
    alt: "Bottles of golden oils and vinegars",
  },
};

const fallbackVisual: CategoryVisual = {
  tag: "From local stores",
  blurb: "Explore fresh picks from neighbourhood stores.",
  image: "/images/cat-pantry.jpg",
  alt: "Fresh grocery ingredients from local stores",
};

export function CategoryShowcase() {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetchCategories(controller.signal)
      .then((result) => {
        if (cancelled) return;
        setCategories(result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled || (cause instanceof DOMException && cause.name === "AbortError")) return;
        setError(cause instanceof Error ? cause.message : "Categories couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [reloadKey]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  return (
    <section id="categories" className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-forest-soft">
              <span className="h-px w-6 bg-orange" aria-hidden />
              Browse the aisles
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-4xl lg:text-[2.85rem]">
              Everything fresh, gathered in one basket.
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-muted lg:pb-1">
            From crisp morning greens to the pantry staples you reach for every
            day — explore the aisles waiting inside your neighbourhood stores.
          </p>
        </Reveal>

        {loading ? (
          <div aria-hidden className="mt-10 grid auto-rows-[13rem] animate-pulse grid-cols-2 gap-4 sm:auto-rows-[15rem] sm:gap-5 lg:auto-rows-[13rem] lg:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((tile) => (
              <div key={tile} className="rounded-[1.85rem] bg-cream-deep/70" />
            ))}
            <span className="sr-only" role="status">Loading categories…</span>
          </div>
        ) : error ? (
          <div role="alert" className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[1.75rem] border border-coral/25 bg-coral-soft p-5 sm:flex-row sm:items-center">
            <p className="flex items-start gap-2 text-sm text-[#7a2f1d]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {error}
            </p>
            <button type="button" onClick={retry} className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-xs font-semibold text-cream hover:bg-forest-deep">
              <RefreshCw className="h-4 w-4" aria-hidden />
              Try again
            </button>
          </div>
        ) : categories.length === 0 ? (
          <p className="mt-10 rounded-[1.75rem] border border-dashed border-forest/20 bg-cream/50 px-6 py-10 text-center text-sm text-muted">
            Grocery categories are being prepared. Please check the shop again soon.
          </p>
        ) : (
          <div className="mt-10 grid auto-rows-[13rem] grid-cols-2 gap-4 sm:auto-rows-[15rem] sm:gap-5 lg:auto-rows-[13rem] lg:grid-cols-4">
            {categories.map((category, index) => {
              const visual = categoryVisuals[category.name] ?? fallbackVisual;
              return (
                <Reveal key={category.name} delay={(index % 4) * 0.06} y={20}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(category.name)}`}
                    aria-label={`Shop ${category.name}; ${category.count} products`}
                    className={`group relative block h-full overflow-hidden rounded-[1.85rem] bg-forest shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card ${
                      index === 0 ? "col-span-2 row-span-1 lg:row-span-2" : ""
                    }`}
                  >
                    <Image
                      src={visual.image}
                      alt={visual.alt}
                      fill
                      sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/35 to-transparent"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-cream px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.13em] text-forest shadow-soft sm:left-4 sm:top-4">
                      {visual.tag}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                      <h3 className={`font-display font-bold leading-tight tracking-[-0.02em] text-cream ${index === 0 ? "text-xl sm:text-2xl lg:text-3xl" : "text-[1.08rem] sm:text-xl"}`}>
                        {category.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-cream/80 sm:text-sm">
                        {visual.blurb}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-orange">
                        Shop now
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
