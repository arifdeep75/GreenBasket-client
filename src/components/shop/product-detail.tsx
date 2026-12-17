"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Minus,
  PackageCheck,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBasket,
  Store,
  Truck,
  Leaf,
} from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/shop/product-card";
import { ReviewsSection } from "@/components/shop/reviews-section";
import { ProductsError } from "@/components/shop/product-grid";
import { ROLE_LABELS, asRole, dashboardPath } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import {
  fetchProduct,
  fetchProducts,
  formatTaka,
  savingsAmount,
  type Product,
} from "@/lib/products";

const MAX_PER_ORDER = 20;

function DetailSkeleton({ label = "Loading product details…" }: { label?: string }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
      <div aria-hidden className="animate-pulse">
        <div className="h-4 w-56 rounded-full bg-cream-deep" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          <div className="aspect-[4/3.4] rounded-[2.25rem] bg-cream-deep" />
          <div className="space-y-4 py-2">
            <div className="h-6 w-32 rounded-full bg-cream-deep/80" />
            <div className="h-11 w-4/5 rounded-2xl bg-cream-deep" />
            <div className="h-4 w-full rounded-full bg-cream-deep/70" />
            <div className="h-4 w-11/12 rounded-full bg-cream-deep/70" />
            <div className="h-10 w-44 rounded-full bg-cream-deep" />
            <div className="h-12 w-full rounded-full bg-cream-deep" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="h-24 rounded-2xl bg-cream-deep/70" />
              <div className="h-24 rounded-2xl bg-cream-deep/70" />
            </div>
          </div>
        </div>
      </div>
      <span role="status" className="sr-only">
        {label}
      </span>
    </div>
  );
}

export function ProductDetail({ productId }: { productId: string }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { data: session, isPending } = authClient.useSession();
  const { addItem, isInCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "not-found" | "error">(
    "loading",
  );
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [related, setRelated] = useState<Product[]>([]);

  const signedIn = Boolean(session?.user);
  const role = asRole(session?.user?.role);
  const canOrder = !session?.user || role === "user";

  useEffect(() => {
    if (isPending || signedIn) return;
    const target = `/products/${productId}`;
    router.replace(`/login?next=${encodeURIComponent(target)}`);
  }, [isPending, signedIn, productId, router]);

  useEffect(() => {
    if (!signedIn) return;

    const controller = new AbortController();
    let cancelled = false;

    fetchProduct(productId, controller.signal)
      .then((result) => {
        if (cancelled) return;
        setProduct(result);
        setStatus("ready");
        setError(null);
        setQuantity(1);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        if (cause instanceof DOMException && cause.name === "AbortError") return;

        if (cause instanceof Error && cause.message === "PRODUCT_NOT_FOUND") {
          setProduct(null);
          setStatus("not-found");
          return;
        }

        setStatus("error");
        setError(
          cause instanceof Error
            ? cause.message
            : "This product couldn't be loaded right now.",
        );
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [productId, signedIn, reloadKey]);

  useEffect(() => {
    if (!product) return;

    const controller = new AbortController();
    let cancelled = false;

    fetchProducts({ category: product.category, limit: 4 }, controller.signal)
      .then((result) => {
        if (cancelled) return;
        setRelated(result.products.filter((item) => item.id !== product.id).slice(0, 4));
      })
      .catch(() => {
        // Related picks are optional; ignore failures so the main detail stays clean.
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [product]);

  const retry = useCallback(() => {
    setStatus("loading");
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  if (isPending || !signedIn) {
    return <DetailSkeleton label="Checking your session…" />;
  }

  if (status === "loading") {
    return <DetailSkeleton />;
  }

  if (status === "not-found") {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 text-center sm:px-8 sm:py-24">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-orange-soft text-forest">
          <ShoppingBasket className="h-7 w-7" aria-hidden />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-[-0.03em] text-forest">
          This product isn&apos;t on the shelves
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted">
          It may have sold out or been removed by the store. Explore the shop for
          more fresh picks.
        </p>
        <Link
          href="/shop"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to the shop
        </Link>
      </div>
    );
  }

  if (status === "error" || !product) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <ProductsError
          message={error ?? "This product couldn't be loaded right now."}
          onRetry={retry}
        />
      </div>
    );
  }

  const lowStock = product.inStock && product.stock <= 5;
  const maxQuantity = Math.max(1, Math.min(product.stock, MAX_PER_ORDER));
  const savings = savingsAmount(product);
  const inCart = isInCart(product.id);

  const availability = !product.inStock
    ? { label: "Out of stock", dot: "bg-coral", tone: "text-coral" }
    : lowStock
      ? { label: `Only ${product.stock} left in stock`, dot: "bg-orange", tone: "text-[#a86400]" }
      : { label: `In stock (${product.stock} available)`, dot: "bg-fresh", tone: "text-forest" };

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-5 pt-6 sm:px-8 lg:px-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="transition-colors hover:text-forest">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted/50" aria-hidden />
          <Link href="/shop" className="transition-colors hover:text-forest">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted/50" aria-hidden />
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="transition-colors hover:text-forest"
          >
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted/50" aria-hidden />
          <span aria-current="page" className="max-w-[14rem] truncate font-semibold text-forest sm:max-w-xs">
            {product.name}
          </span>
        </nav>
      </div>

      <section className="mx-auto w-full max-w-7xl px-5 pb-16 pt-6 sm:px-8 sm:pb-20 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          <Reveal y={16}>
            <div className="lg:sticky lg:top-28">
              <div className="relative aspect-[4/3.4] overflow-hidden rounded-[2.25rem] border-[5px] border-white bg-cream-deep/50 shadow-card sm:rounded-[2.6rem]">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(min-width: 1024px) 48vw, 92vw"
                  preload
                  fetchPriority="high"
                  className={`object-cover ${product.inStock ? "" : "opacity-65 saturate-50"}`}
                />
                {product.hasDiscount ? (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-coral px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-soft">
                    Save {product.discountPercent}%
                  </span>
                ) : null}
                <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.13em] text-forest shadow-soft">
                  {product.category}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Truck, label: "Fast home delivery" },
                  { icon: Leaf, label: "Freshness promise" },
                  { icon: ShieldCheck, label: "Secure payments" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2.5 rounded-2xl border border-line/80 bg-white px-3.5 py-3 text-xs font-semibold text-forest shadow-soft"
                  >
                    <item.icon className="h-4 w-4 shrink-0 text-orange" aria-hidden />
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal y={18} delay={0.05}>
            <div>
              <Link
                href={`/shop?search=${encodeURIComponent(product.storeName)}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-fresh-soft px-3.5 py-1.5 text-xs font-bold text-forest transition-colors hover:bg-fresh/25"
              >
                <Store className="h-3.5 w-3.5" aria-hidden />
                {product.storeName}
              </Link>

              <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-forest sm:text-4xl lg:text-[2.85rem]">
                {product.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="font-semibold text-forest">{product.category}</span>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <span className={`h-2 w-2 rounded-full ${availability.dot}`} aria-hidden />
                  <span className={availability.tone}>{availability.label}</span>
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-2 rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft">
                <span className="font-display text-[2.3rem] font-extrabold leading-none tracking-[-0.04em] text-forest">
                  {formatTaka(product.discountedPrice)}
                </span>
                {product.hasDiscount ? (
                  <>
                    <span className="pb-1 text-base font-medium text-muted line-through">
                      {formatTaka(product.regularPrice)}
                    </span>
                    <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-coral-soft px-2.5 py-1 text-xs font-bold text-coral">
                      -{product.discountPercent}% · save {formatTaka(savings)}
                    </span>
                  </>
                ) : null}
                <span className="w-full text-sm text-muted sm:w-auto sm:pb-1">
                  per {product.unit}
                </span>
              </div>

              <p className="mt-6 text-base leading-relaxed text-muted">
                {product.description}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-line/80 bg-white px-4 py-3">
                  <dt className="text-xs font-semibold uppercase tracking-[0.13em] text-muted">
                    Unit
                  </dt>
                  <dd className="mt-1 font-display text-base font-bold text-forest">
                    {product.unit}
                  </dd>
                </div>
                <div className="rounded-2xl border border-line/80 bg-white px-4 py-3">
                  <dt className="text-xs font-semibold uppercase tracking-[0.13em] text-muted">
                    Availability
                  </dt>
                  <dd className={`mt-1 font-display text-base font-bold ${availability.tone}`}>
                    {product.inStock ? `${product.stock} in stock` : "Out of stock"}
                  </dd>
                </div>
              </dl>

              {canOrder ? (
                <div className="mt-6 rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex h-12 items-center rounded-full border border-line bg-cream">
                      <button
                        type="button"
                        onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                        disabled={quantity <= 1 || !product.inStock}
                        aria-label="Decrease quantity"
                        className="grid h-12 w-12 place-items-center rounded-full text-forest transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" aria-hidden />
                      </button>
                      <span
                        aria-live="polite"
                        className="w-10 text-center font-display text-base font-extrabold text-forest"
                      >
                        {product.inStock ? quantity : 0}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((current) => Math.min(maxQuantity, current + 1))
                        }
                        disabled={!product.inStock || quantity >= maxQuantity}
                        aria-label="Increase quantity"
                        className="grid h-12 w-12 place-items-center rounded-full text-forest transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" aria-hidden />
                      </button>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      onClick={() => addItem(product, quantity)}
                      disabled={!product.inStock}
                      className="inline-flex h-12 min-w-[12rem] flex-1 items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep disabled:cursor-not-allowed disabled:bg-cream-deep disabled:text-muted disabled:shadow-none disabled:hover:translate-y-0"
                    >
                      <ShoppingBasket className="h-4 w-4" aria-hidden />
                      {product.inStock
                        ? `Add to cart · ${formatTaka(product.discountedPrice * quantity)}`
                        : "Out of stock"}
                    </motion.button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                    {inCart ? (
                      <Link
                        href="/cart"
                        className="inline-flex items-center gap-1.5 font-bold text-forest underline decoration-orange decoration-2 underline-offset-4 hover:text-forest-soft"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden />
                        In your cart — view cart
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-muted">
                        <PackageCheck className="h-3.5 w-3.5 text-forest/50" aria-hidden />
                        Packed fresh after you order
                      </span>
                    )}
                    {lowStock ? (
                      <span className="font-semibold text-[#a86400]">
                        Hurry — only {product.stock} left
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-[1.6rem] border border-orange/30 bg-orange-soft/50 p-5 shadow-soft">
                  <p className="text-sm font-semibold text-forest">
                    Signed in as {ROLE_LABELS[role]}. Only customer accounts can add items to a cart or place orders.
                  </p>
                  <Link
                    href={dashboardPath(role)}
                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-forest-deep"
                  >
                    Go to {ROLE_LABELS[role].toLowerCase()} dashboard
                  </Link>
                </div>
              )}

              <div className="mt-5 rounded-[1.6rem] border border-line/80 bg-cream/70 p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-forest">
                  <Store className="h-4 w-4 text-orange" aria-hidden />
                  Sold by {product.store.name}
                </h2>
                {product.store.address ? (
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {product.store.address}
                  </p>
                ) : null}
                <Link
                  href={`/shop?search=${encodeURIComponent(product.storeName)}`}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-forest underline decoration-orange decoration-2 underline-offset-4 transition-colors hover:text-forest-soft"
                >
                  See more from this store
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        <ReviewsSection productId={product.id} />

        {related.length > 0 ? (
          <div className="mt-16 sm:mt-20">
            <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-forest-soft">
                  <span className="h-px w-6 bg-orange" aria-hidden />
                  More from this aisle
                </span>
                <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-forest sm:text-[2rem]">
                  You may also like
                </h2>
              </div>
              <Link
                href={`/shop?category=${encodeURIComponent(product.category)}`}
                className="inline-flex items-center gap-1.5 self-start rounded-full border border-forest/15 bg-white px-5 py-2.5 text-sm font-semibold text-forest shadow-soft transition-all hover:-translate-y-0.5 hover:border-forest/30 hover:bg-fresh-soft"
              >
                View all in {product.category}
                <ChevronRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}

export function ProductDetailErrorFallback() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
      <div className="rounded-[1.75rem] border border-line bg-white p-8 text-center">
        <RefreshCw className="mx-auto h-8 w-8 text-forest" aria-hidden />
        <p className="mt-4 font-display text-xl font-bold text-forest">
          Something went wrong while opening this product.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-flex items-center justify-center rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream"
        >
          Back to the shop
        </Link>
      </div>
    </div>
  );
}
