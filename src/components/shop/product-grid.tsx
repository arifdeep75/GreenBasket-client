"use client";

import { AlertCircle, RefreshCw, ShoppingBasket, Sparkles } from "lucide-react";
import type { Product } from "@/lib/products";
import { ProductCard } from "./product-card";

export function ProductGrid({
  products,
  variant = "default",
  priorityCount = 0,
}: {
  products: Product[];
  variant?: "default" | "offer";
  priorityCount?: number;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          variant={variant}
          priority={index < priorityCount}
        />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      aria-hidden
      className="grid animate-pulse gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-[1.75rem] border border-line/70 bg-white"
        >
          <div className="aspect-[4/3.15] bg-cream-deep/70" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-2/5 rounded-full bg-cream-deep/80" />
            <div className="h-5 w-4/5 rounded-full bg-cream-deep" />
            <div className="h-3 w-1/2 rounded-full bg-cream-deep/70" />
            <div className="h-7 w-2/5 rounded-full bg-cream-deep" />
            <div className="flex gap-2.5 pt-1">
              <div className="h-11 flex-1 rounded-full bg-cream-deep" />
              <div className="h-11 w-24 rounded-full bg-cream-deep/70" />
            </div>
          </div>
        </div>
      ))}
      <span className="sr-only" role="status">
        Loading fresh products…
      </span>
    </div>
  );
}

export function ProductsError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-4 rounded-[1.75rem] border border-coral/25 bg-coral-soft p-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-coral">
          <AlertCircle className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="font-display text-base font-bold text-[#7a2f1d]">
            The shelves didn&apos;t load
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#8a3b26]">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-forest-deep"
      >
        <RefreshCw className="h-4 w-4" aria-hidden />
        Try again
      </button>
    </div>
  );
}

export function ProductsEmpty({
  title = "Nothing on this shelf yet",
  description = "Try a different category or clear your filters to see more fresh picks.",
  actionLabel,
  actionHref,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-forest/20 bg-white/70 px-6 py-14 text-center">
      <span className="relative grid h-16 w-16 place-items-center rounded-2xl bg-fresh-soft text-forest">
        <ShoppingBasket className="h-7 w-7" aria-hidden />
        <Sparkles className="absolute -right-1.5 -top-1.5 h-5 w-5 text-orange" aria-hidden />
      </span>
      <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.02em] text-forest">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {actionLabel && actionHref ? (
        <a
          href={actionHref}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-forest-deep"
        >
          {actionLabel}
        </a>
      ) : null}
    </div>
  );
}
