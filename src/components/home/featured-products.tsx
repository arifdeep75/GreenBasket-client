"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import {
  ProductGrid,
  ProductGridSkeleton,
  ProductsEmpty,
  ProductsError,
} from "@/components/shop/product-grid";
import { fetchProducts, type Product } from "@/lib/products";

export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetchProducts({ featured: true, limit: 8 }, controller.signal)
      .then((result) => {
        if (cancelled) return;
        setProducts(result.products);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(
          cause instanceof Error
            ? cause.message
            : "The featured products couldn't be loaded right now.",
        );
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
    <section id="featured" className="scroll-mt-24 bg-cream py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-fresh-soft px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.17em] text-forest">
              <Sparkles className="h-3.5 w-3.5 text-orange" aria-hidden />
              Fresh picks this week
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-forest sm:text-4xl lg:text-[2.85rem]">
              Featured groceries, ready for your basket.
            </h2>
          </div>
          <div className="flex items-center gap-4 lg:pb-1">
            <p className="hidden max-w-xs text-sm leading-relaxed text-muted xl:block">
              Hand-picked favourites from local stores, updated as fresh stock
              arrives.
            </p>
            <Link
              href="/shop"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-forest/15 bg-white px-5 py-3 text-sm font-semibold text-forest shadow-soft transition-all hover:-translate-y-0.5 hover:border-forest/30 hover:bg-fresh-soft"
            >
              View all in shop
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        </Reveal>

        <div className="mt-9">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : error ? (
            <ProductsError message={error} onRetry={retry} />
          ) : products.length === 0 ? (
            <ProductsEmpty
              title="Featured picks are on their way"
              description="Our store partners are restocking the shelves. Browse the full shop in the meantime."
              actionLabel="Open the shop"
              actionHref="/shop"
            />
          ) : (
            <ProductGrid products={products} priorityCount={4} />
          )}
        </div>

        <div className="mt-9 flex justify-center">
          <Link
            href="/shop"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep"
          >
            Browse the full shop
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
