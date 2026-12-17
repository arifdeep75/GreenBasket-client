"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Heart, ShoppingBasket, Store } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { asRole } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import { formatTaka, savingsAmount, type Product } from "@/lib/products";

type ProductCardProps = {
  product: Product;
  variant?: "default" | "offer";
  priority?: boolean;
};

export function ProductCard({ product, variant = "default", priority = false }: ProductCardProps) {
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const { addItem } = useCart();
  const { data: session } = authClient.useSession();
  const [saved, setSaved] = useState(false);
  const isCustomer = Boolean(session?.user) && asRole(session?.user?.role) === "user";
  const canUseCart = !session?.user || isCustomer;
  const effectiveSaved = isCustomer && saved;

  useEffect(() => {
    if (!isCustomer) return;
    fetch("/api/bonus/wishlist", { credentials: "include" })
      .then((response) => response.json())
      .then((payload) => {
        const products = (payload.data?.products ?? []) as Product[];
        setSaved(products.some((item) => item.id === product.id));
      })
      .catch(() => undefined);
  }, [isCustomer, product.id]);

  async function toggleWishlist() {
    if (!session?.user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (!isCustomer) return;
    const method = effectiveSaved ? "DELETE" : "PUT";
    const response = await fetch(`/api/bonus/wishlist/${product.id}`, { method, credentials: "include" });
    if (response.ok) setSaved(!effectiveSaved);
  }

  const lowStock = product.inStock && product.stock <= 5;
  const savings = savingsAmount(product);

  const availability = !product.inStock
    ? { label: "Out of stock", tone: "text-coral", dot: "bg-coral" }
    : lowStock
      ? { label: `Only ${product.stock} left`, tone: "text-[#a86400]", dot: "bg-orange" }
      : { label: "In stock", tone: "text-forest", dot: "bg-fresh" };

  return (
    <motion.article
      whileHover={reduceMotion ? undefined : { y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft transition-shadow duration-300 hover:shadow-card"
    >
      <div className="relative aspect-[4/3.15] overflow-hidden bg-cream-deep/50">
        <Link
          href={`/products/${product.id}`}
          aria-label={`View details for ${product.name}`}
          className="absolute inset-0 z-10"
        />
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
          priority={priority}
          className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            product.inStock ? "" : "opacity-65 saturate-50"
          }`}
        />

        {product.hasDiscount ? (
          <span className="absolute left-3.5 top-3.5 z-20 inline-flex items-center gap-1 rounded-full bg-coral px-3 py-1 text-[0.68rem] font-extrabold uppercase tracking-[0.08em] text-white shadow-soft">
            Save {product.discountPercent}%
          </span>
        ) : null}
        {isCustomer ? (
          <button type="button" onClick={toggleWishlist} aria-label={effectiveSaved ? "Remove from wishlist" : "Add to wishlist"} className="absolute right-3.5 top-3.5 z-30 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-coral shadow-soft">
            <Heart className={`h-4.5 w-4.5 ${effectiveSaved ? "fill-coral" : ""}`} />
          </button>
        ) : null}

        <span className="absolute bottom-3.5 left-3.5 z-20 rounded-full bg-white/95 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.13em] text-forest shadow-soft">
          {product.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-muted">
          <Store className="h-3.5 w-3.5 shrink-0 text-forest/50" aria-hidden />
          <span className="truncate">{product.storeName}</span>
        </p>

        <h3 className="mt-2 font-display text-[1.08rem] font-bold leading-snug tracking-[-0.02em] text-forest">
          <Link
            href={`/products/${product.id}`}
            className="transition-colors hover:text-forest-soft"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span className="font-medium text-muted">{product.unit}</span>
          <span className={`inline-flex items-center gap-1.5 font-semibold ${availability.tone}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${availability.dot}`} aria-hidden />
            {availability.label}
          </span>
        </div>

        <div className="mt-3.5 flex flex-wrap items-end gap-x-2 gap-y-1">
          <span className="font-display text-[1.45rem] font-extrabold leading-none tracking-[-0.03em] text-forest">
            {formatTaka(product.discountedPrice)}
          </span>
          {product.hasDiscount ? (
            <>
              <span className="pb-0.5 text-sm font-medium text-muted line-through">
                {formatTaka(product.regularPrice)}
              </span>
              <span className="pb-0.5 text-xs font-bold text-coral">
                Save {formatTaka(savings)}
              </span>
            </>
          ) : (
            <span className="pb-0.5 text-xs font-medium text-muted">/ {product.unit}</span>
          )}
        </div>

        <div className="mt-5 flex flex-row gap-2 sm:gap-2.5">
          {canUseCart ? (
            <button
              type="button"
              onClick={() => addItem(product)}
              disabled={!product.inStock}
              className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-forest px-2.5 text-xs font-semibold text-cream shadow-soft transition-all hover:bg-forest-deep disabled:cursor-not-allowed disabled:bg-cream-deep disabled:text-muted disabled:shadow-none sm:gap-2 sm:px-4 sm:text-sm"
            >
              <ShoppingBasket className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden />
              {product.inStock ? "Add to cart" : "Unavailable"}
            </button>
          ) : null}
          <Link
            href={`/products/${product.id}`}
            className={`inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full px-2 text-xs transition-all sm:gap-1.5 sm:px-4 sm:text-sm ${
              variant === "offer"
                ? "bg-orange font-bold text-forest-deep hover:bg-[#f7b23f]"
                : "border border-forest/15 bg-white font-semibold text-forest hover:border-forest/30 hover:bg-fresh-soft"
            }`}
          >
            {variant === "offer" ? "Shop now" : "View details"}
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
