"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBasket,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { Reveal } from "@/components/motion/reveal";
import { useCart } from "@/components/providers/cart-provider";
import { ROLE_LABELS, asRole, dashboardPath } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import { formatTaka } from "@/lib/products";

const FREE_DELIVERY_THRESHOLD = 1000;
const DELIVERY_FEE = 60;
const MAX_PER_ITEM = 20;

function CartSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
      <div aria-hidden className="animate-pulse">
        <div className="h-5 w-32 rounded-full bg-cream-deep" />
        <div className="mt-4 h-11 w-2/3 max-w-md rounded-2xl bg-cream-deep" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
          <div className="space-y-4">
            <div className="h-32 rounded-[1.75rem] bg-white" />
            <div className="h-32 rounded-[1.75rem] bg-white" />
          </div>
          <div className="h-80 rounded-[1.75rem] bg-white" />
        </div>
      </div>
      <span role="status" className="sr-only">
        Loading your cart…
      </span>
    </div>
  );
}

export function CartView({ embedded = false }: { embedded?: boolean }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const { items, hydrated, totalItems, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();

  const userRole = session?.user ? asRole(session.user.role) : null;

  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace(`/login?next=${encodeURIComponent("/cart")}&reason=cart`);
    }
  }, [sessionPending, session?.user, router]);

  if (sessionPending || !session?.user || !hydrated) {
    return embedded ? (
      <div aria-hidden className="animate-pulse">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
          <div className="space-y-4">
            <div className="h-32 rounded-[1.75rem] bg-cream-deep/60" />
            <div className="h-32 rounded-[1.75rem] bg-cream-deep/60" />
          </div>
          <div className="h-80 rounded-[1.75rem] bg-cream-deep/60" />
        </div>
        <span role="status" className="sr-only">
          Loading your cart…
        </span>
      </div>
    ) : (
      <CartSkeleton />
    );
  }

  if (session?.user && userRole && userRole !== "user") {
    return (
      <section className={embedded ? "" : "bg-cream pb-16 pt-12 sm:pb-20 sm:pt-16"}>
        <div className={embedded ? "" : "mx-auto w-full max-w-3xl px-5 sm:px-8"}>
          <div className="rounded-[2rem] border border-orange/30 bg-white p-8 text-center shadow-card sm:p-10">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-orange-soft text-forest">
              <Lock className="h-7 w-7" aria-hidden />
            </span>
            <h1 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.03em] text-forest sm:text-3xl">
              Customer cart only
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              You&apos;re signed in as {ROLE_LABELS[userRole]}. Only customer accounts can use the
              shopping cart or place orders.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={dashboardPath(userRole)}
                className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream shadow-soft transition-colors hover:bg-forest-deep"
              >
                Go to {ROLE_LABELS[userRole].toLowerCase()} dashboard
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-sm font-semibold text-forest transition-colors hover:bg-fresh-soft"
              >
                Browse storefront
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const savings = items.reduce(
    (sum, item) => sum + Math.max(0, item.regularPrice - item.discountedPrice) * item.quantity,
    0,
  );
  const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  function handleCheckout() {
    if (!session?.user) {
      router.push(`/login?next=${encodeURIComponent("/checkout")}`);
      return;
    }
    if (asRole(session.user.role) !== "user") {
      toast.error("Only customer accounts can place orders.");
      router.replace(dashboardPath(session.user.role));
      return;
    }
    router.push("/checkout");
  }

  return (
    <section className={embedded ? "" : "bg-cream pb-16 pt-10 sm:pb-20 sm:pt-14"}>
      <div className={embedded ? "" : "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10"}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          {embedded ? (
            <div>
              <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-[-0.025em] text-forest">
                <ShoppingBasket className="h-5 w-5 text-orange" aria-hidden />
                My cart
              </h2>
              <p className="mt-1 text-sm text-muted">
                {items.length === 0
                  ? "Your basket is waiting to be filled with something fresh."
                  : `${totalItems} ${totalItems === 1 ? "item" : "items"} from ${new Set(items.map((item) => item.storeName)).size} ${new Set(items.map((item) => item.storeName)).size === 1 ? "store" : "stores"}.`}
              </p>
            </div>
          ) : (
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-fresh-soft px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.17em] text-forest">
                <ShoppingBasket className="h-3.5 w-3.5 text-orange" aria-hidden />
                Your basket
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.04em] text-forest sm:text-4xl lg:text-[2.9rem]">
                My cart
              </h1>
              <p className="mt-3 text-base text-muted">
                {items.length === 0
                  ? "Your basket is waiting to be filled with something fresh."
                  : `${totalItems} ${totalItems === 1 ? "item" : "items"} from ${new Set(items.map((item) => item.storeName)).size} ${new Set(items.map((item) => item.storeName)).size === 1 ? "store" : "stores"}.`}
              </p>
            </Reveal>
          )}

          {items.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                clearCart();
                toast.success("Cart cleared.");
              }}
              className="inline-flex items-center gap-2 self-start rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-coral transition-colors hover:border-coral/40 hover:bg-coral-soft sm:self-auto"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              Clear cart
            </button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <Reveal className="mt-10">
            <div className="flex flex-col items-center justify-center rounded-[2rem] border border-dashed border-forest/20 bg-white/80 px-6 py-16 text-center shadow-soft sm:py-20">
              <span className="grid h-20 w-20 place-items-center rounded-[1.6rem] bg-fresh-soft text-forest">
                <ShoppingBasket className="h-9 w-9" aria-hidden />
              </span>
              <h2 className="mt-6 font-display text-2xl font-extrabold tracking-[-0.03em] text-forest sm:text-3xl">
                Your basket is empty
              </h2>
              <p className="mt-3 max-w-md text-base leading-relaxed text-muted">
                Add fresh vegetables, fruits, dairy and pantry staples from local
                stores — they&apos;ll show up here.
              </p>
              <Link
                href="/shop"
                className="group mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-forest px-7 py-3.5 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep"
              >
                Start shopping
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </div>
          </Reveal>
        ) : (
          <div className="mt-9 grid items-start gap-6 lg:grid-cols-[1.55fr_0.95fr]">
            <div className="space-y-4">
              {items.map((item, index) => {
                const maxAllowed = Math.max(1, Math.min(item.stock, MAX_PER_ITEM));
                const lineTotal = item.discountedPrice * item.quantity;

                return (
                  <Reveal key={item.productId} delay={Math.min(index * 0.04, 0.2)} y={14}>
                    <motion.article
                      whileHover={reduceMotion ? undefined : { y: -3 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="flex flex-col gap-4 rounded-[1.75rem] border border-line/80 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:p-5"
                    >
                      <Link
                        href={`/products/${item.productId}`}
                        className="relative block h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-cream-deep/50 sm:h-28 sm:w-32"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="128px"
                          className="object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-muted">
                          {item.storeName}
                        </p>
                        <h2 className="mt-1 font-display text-lg font-bold leading-snug tracking-[-0.02em] text-forest">
                          <Link
                            href={`/products/${item.productId}`}
                            className="transition-colors hover:text-forest-soft"
                          >
                            {item.name}
                          </Link>
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
                          <span className="rounded-full bg-cream px-2.5 py-0.5 font-semibold text-forest">
                            {item.category}
                          </span>
                          <span>{item.unit}</span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-end gap-x-2 gap-y-1">
                          <span className="font-display text-lg font-extrabold text-forest">
                            {formatTaka(item.discountedPrice)}
                          </span>
                          {item.hasDiscount ? (
                            <>
                              <span className="pb-0.5 text-sm text-muted line-through">
                                {formatTaka(item.regularPrice)}
                              </span>
                              <span className="pb-0.5 text-xs font-bold text-coral">
                                -{item.discountPercent}%
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center sm:gap-3">
                        <div className="inline-flex h-11 items-center rounded-full border border-line bg-cream">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="grid h-11 w-10 place-items-center rounded-full text-forest transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden />
                          </button>
                          <span
                            aria-live="polite"
                            className="w-8 text-center font-display text-sm font-extrabold text-forest"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            disabled={item.quantity >= maxAllowed}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="grid h-11 w-10 place-items-center rounded-full text-forest transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        </div>

                        <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
                          <p className="font-display text-base font-extrabold text-forest">
                            {formatTaka(lineTotal)}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              removeItem(item.productId);
                              toast.success(`${item.name} removed from your basket.`);
                            }}
                            aria-label={`Remove ${item.name} from cart`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-coral transition-colors hover:text-[#c24f33]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                            Remove
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  </Reveal>
                );
              })}

              <div className="pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-5 py-3 text-sm font-semibold text-forest shadow-soft transition-all hover:-translate-y-0.5 hover:border-forest/30 hover:bg-fresh-soft"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                  Continue shopping
                </Link>
              </div>
            </div>

            <Reveal delay={0.08} className="lg:sticky lg:top-28">
              <aside
                aria-labelledby="order-summary-heading"
                className="rounded-[1.9rem] border border-line/80 bg-white p-6 shadow-card"
              >
                <h2
                  id="order-summary-heading"
                  className="font-display text-xl font-extrabold tracking-[-0.02em] text-forest"
                >
                  Order summary
                </h2>

                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted">
                      Subtotal ({totalItems} {totalItems === 1 ? "item" : "items"})
                    </dt>
                    <dd className="font-semibold text-forest">{formatTaka(subtotal)}</dd>
                  </div>
                  {savings > 0 ? (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="inline-flex items-center gap-1.5 text-muted">
                        <BadgePercent className="h-4 w-4 text-coral" aria-hidden />
                        Offer savings
                      </dt>
                      <dd className="font-semibold text-coral">−{formatTaka(savings)}</dd>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted">Delivery</dt>
                    <dd className="font-semibold text-forest">
                      {deliveryFee === 0 ? "Free" : formatTaka(deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-line pt-3 text-base">
                    <dt className="font-display font-bold text-forest">Total</dt>
                    <dd className="font-display text-2xl font-extrabold tracking-[-0.03em] text-forest">
                      {formatTaka(total)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 rounded-2xl bg-cream/80 p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold text-forest">
                    <Truck className="h-4 w-4 text-orange" aria-hidden />
                    {remainingForFreeDelivery === 0
                      ? "You've unlocked free delivery!"
                      : `Add ${formatTaka(remainingForFreeDelivery)} more for free delivery`}
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Progress towards free delivery"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-cream-deep"
                  >
                    <div
                      className="h-full rounded-full bg-fresh transition-[width] duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep"
                >
                  {session?.user ? (
                    <>
                      <Lock className="h-4 w-4" aria-hidden />
                      Proceed to checkout
                    </>
                  ) : (
                    <>
                      Sign in to checkout
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </>
                  )}
                </button>

                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-forest/60" aria-hidden />
                  Cash on delivery or secure Stripe checkout
                </p>
              </aside>
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
}
