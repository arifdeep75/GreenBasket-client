"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BadgePercent } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import {
  ProductGrid,
  ProductGridSkeleton,
  ProductsEmpty,
  ProductsError,
} from "@/components/shop/product-grid";
import { fetchProducts, type Product } from "@/lib/products";

export function SpecialOffers() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetchProducts({ offers: true, limit: 4, sort: "discount" }, controller.signal)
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
            : "This week's offers couldn't be loaded right now.",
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
    <section
      id="offers"
      className="relative scroll-mt-24 overflow-hidden bg-forest py-16 text-cream sm:py-20 lg:py-24"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-fresh/10" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rotate-12 rounded-[6rem] bg-orange/10" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-orange px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.17em] text-forest-deep">
              <BadgePercent className="h-3.5 w-3.5" aria-hidden />
              Special offers
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-cream sm:text-4xl lg:text-[2.85rem]">
              Fresh deals worth filling your basket for.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-cream/75">
              Limited-time price drops on everyday essentials and seasonal
              treats. Grab them while they&apos;re fresh.
            </p>
          </div>

          <Link
            href="/shop?offers=1"
            className="group inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-orange px-6 py-3.5 text-sm font-bold text-forest-deep shadow-soft transition-all hover:-translate-y-0.5 hover:bg-[#f7b23f] lg:self-auto"
          >
            Shop now
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </Reveal>

        <div className="mt-9">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : error ? (
            <ProductsError message={error} onRetry={retry} />
          ) : products.length === 0 ? (
            <div className="rounded-[1.75rem] border border-white/15 bg-white/[0.06]">
              <ProductsEmpty
                title="New offers are being prepared"
                description="Check back soon for fresh discounts, or browse the full shop today."
                actionLabel="Open the shop"
                actionHref="/shop"
              />
            </div>
          ) : (
            <ProductGrid products={products} variant="offer" />
          )}
        </div>
      </div>
    </section>
  );
}
