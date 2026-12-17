"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CreditCard,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { asRole, dashboardPath } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import { formatTaka } from "@/lib/products";

type PaymentMethod = "stripe" | "cash_on_delivery";
type CheckoutResult = {
  checkoutId: string;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  totalAmount: number;
  gatewayUrl?: string;
};

const FREE_DELIVERY_THRESHOLD = 1000;
const DELIVERY_FEE = 60;

export function CheckoutForm() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const { items, hydrated, totalItems, subtotal, clearCart } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash_on_delivery");
  const [stripeAvailable, setStripeAvailable] = useState(false);
  const [paymentOptionsLoaded, setPaymentOptionsLoaded] = useState(false);
  const [paymentOptionsError, setPaymentOptionsError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponLoading, setCouponLoading] = useState(false);

  const userRole = session?.user ? asRole(session.user.role) : null;
  const isNonCustomer = Boolean(session?.user) && userRole !== "user";

  useEffect(() => {
    if (sessionPending) return;
    if (!session?.user) {
      router.replace(`/login?next=${encodeURIComponent("/checkout")}`);
      return;
    }
    if (userRole !== "user") {
      toast.error("Only customer accounts can access checkout.");
      router.replace(dashboardPath(userRole));
    }
  }, [sessionPending, session, userRole, router]);

  useEffect(() => {
    if (sessionPending || !session?.user || isNonCustomer) return;
    let cancelled = false;
    fetch("/api/payments/options", { cache: "no-store" })
      .then(async (response) => {
        const payload = (await response.json()) as {
          success?: boolean;
          message?: string;
          data?: { stripeAvailable?: boolean };
        };
        if (!response.ok || !payload.success || typeof payload.data?.stripeAvailable !== "boolean") {
          throw new Error(payload.message || "Payment options couldn't be loaded.");
        }
        return payload.data.stripeAvailable;
      })
      .then((available) => {
        if (cancelled) return;
        setStripeAvailable(available);
        setPaymentOptionsLoaded(true);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setStripeAvailable(false);
        setPaymentOptionsError(
          `${cause instanceof Error ? cause.message : "Payment options couldn't be loaded."} Cash on delivery is still available.`,
        );
        setPaymentOptionsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionPending, session?.user, isNonCustomer]);

  if (!hydrated || sessionPending || !session?.user || isNonCustomer) {
    return (
      <div aria-hidden className="mx-auto max-w-6xl animate-pulse px-5 py-12 sm:px-8">
        <div className="h-10 w-64 rounded-2xl bg-cream-deep" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="h-[34rem] rounded-[1.75rem] bg-white" />
          <div className="h-72 rounded-[1.75rem] bg-white" />
        </div>
        <span className="sr-only" role="status">Loading checkout…</span>
      </div>
    );
  }

  const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = Math.max(0, subtotal + deliveryFee - couponDiscount);

  async function applyCoupon() {
    if (isNonCustomer) return;
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const response = await fetch("/api/bonus/coupons/validate", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) throw new Error(payload.message || "Coupon couldn't be applied.");
      setAppliedCoupon(payload.data.code);
      setCouponDiscount(payload.data.discount);
      toast.success(`${payload.data.code} applied.`);
    } catch (error) {
      setAppliedCoupon("");
      setCouponDiscount(0);
      toast.error(error instanceof Error ? error.message : "Coupon couldn't be applied.");
    } finally {
      setCouponLoading(false);
    }
  }

  async function submitCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!session?.user) {
      router.replace(`/login?next=${encodeURIComponent("/checkout")}`);
      return;
    }
    if (asRole(session.user.role) !== "user") {
      toast.error("Only customer accounts can place orders.");
      router.replace(dashboardPath(session.user.role));
      return;
    }
    if (!items.length) {
      toast.error("Add products to your basket before checking out.");
      return;
    }
    if (paymentMethod === "stripe" && !stripeAvailable) {
      toast.error("Online payment isn't configured yet. Choose cash on delivery.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders/checkout", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          checkoutId: crypto.randomUUID(),
          paymentMethod,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          delivery: { name, phone, address, city, postcode },
          couponCode: appliedCoupon || undefined,
        }),
      });
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: CheckoutResult;
      };
      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.message || "Checkout couldn't be completed. Please try again.");
      }

      if (payload.data.paymentMethod === "stripe") {
        if (!payload.data.gatewayUrl) {
          throw new Error("Stripe didn't return a secure checkout URL. Please try again.");
        }
        window.location.assign(payload.data.gatewayUrl);
        return;
      }

      clearCart();
      router.replace(
        `/checkout/result?state=success&checkout=${encodeURIComponent(payload.data.checkoutId)}`,
      );
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Checkout couldn't be completed. Please try again.",
      );
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto w-full max-w-4xl px-5 py-16 text-center sm:px-8">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-fresh-soft text-forest">
          <ShoppingBasket className="h-7 w-7" aria-hidden />
        </span>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-forest">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted">Add groceries before continuing to checkout.</p>
        <Link href="/shop" className="mt-6 inline-flex rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream hover:bg-forest-deep">Browse groceries</Link>
      </section>
    );
  }

  return (
    <section className="bg-cream pb-16 pt-10 sm:pb-20 sm:pt-14">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-forest-soft">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to cart
        </Link>
        <div className="mt-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-orange-soft px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-forest">
            <LockKeyhole className="h-3.5 w-3.5" aria-hidden />
            Secure checkout
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.04em] text-forest sm:text-4xl">
            Delivery details
          </h1>
          <p className="mt-2 text-sm text-muted">One payment for your basket; store-specific orders are created for each shop.</p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.35fr_0.8fr]">
          <form onSubmit={submitCheckout} className="space-y-5">
            <section className="rounded-[1.75rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-fresh-soft text-forest"><MapPin className="h-5 w-5" aria-hidden /></span>
                <div>
                  <h2 className="font-display font-bold text-forest">Delivery address</h2>
                  <p className="text-xs text-muted">Tell the stores where to deliver your basket.</p>
                </div>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold text-forest">
                  Customer name
                  <input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
                </label>
                <label className="text-sm font-semibold text-forest">
                  Contact number
                  <input required type="tel" minLength={7} maxLength={20} autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+880 1XXX-XXXXXX" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
                </label>
                <label className="text-sm font-semibold text-forest sm:col-span-2">
                  Street address
                  <textarea required minLength={8} maxLength={300} autoComplete="street-address" rows={3} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="House, road, area, and delivery instructions" className="mt-2 w-full resize-y rounded-xl border border-line bg-cream/60 px-3 py-2.5 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
                </label>
                <label className="text-sm font-semibold text-forest">
                  City
                  <input required minLength={2} maxLength={60} autoComplete="address-level2" value={city} onChange={(event) => setCity(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
                </label>
                <label className="text-sm font-semibold text-forest">
                  Postal code
                  <input required minLength={3} maxLength={20} autoComplete="postal-code" value={postcode} onChange={(event) => setPostcode(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
                </label>
              </div>
            </section>

            <section className="rounded-[1.75rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6">
              <h2 className="font-display font-bold text-forest">Choose payment method</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${paymentMethod === "stripe" ? "border-forest bg-fresh-soft/60 ring-1 ring-forest" : "border-line hover:bg-cream/60"} ${!stripeAvailable ? "cursor-not-allowed opacity-55" : ""}`}>
                  <input type="radio" name="paymentMethod" value="stripe" checked={paymentMethod === "stripe"} disabled={!stripeAvailable} onChange={() => setPaymentMethod("stripe")} className="mt-1 accent-[#174b32]" />
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-soft text-forest"><CreditCard className="h-4 w-4" aria-hidden /></span>
                  <span>
                    <span className="block text-sm font-bold text-forest">Stripe</span>
                    <span className="mt-0.5 block text-xs text-muted">Secure card checkout</span>
                  </span>
                </label>
                <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${paymentMethod === "cash_on_delivery" ? "border-forest bg-fresh-soft/60 ring-1 ring-forest" : "border-line hover:bg-cream/60"}`}>
                  <input type="radio" name="paymentMethod" value="cash_on_delivery" checked={paymentMethod === "cash_on_delivery"} onChange={() => setPaymentMethod("cash_on_delivery")} className="mt-1 accent-[#174b32]" />
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-soft text-forest"><Banknote className="h-4 w-4" aria-hidden /></span>
                  <span>
                    <span className="block text-sm font-bold text-forest">Cash on delivery</span>
                    <span className="mt-0.5 block text-xs text-muted">Pay when your groceries arrive</span>
                  </span>
                </label>
              </div>
              {paymentOptionsLoaded && !stripeAvailable ? (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-orange-soft/60 p-3 text-xs leading-relaxed text-forest">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  {paymentOptionsError || "Stripe is not configured on this server. Cash on delivery is available."}
                </p>
              ) : null}
            </section>

            <button type="submit" disabled={submitting} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-bold text-cream shadow-soft transition hover:bg-forest-deep disabled:cursor-wait disabled:opacity-60">
              {submitting ? "Preparing your order…" : paymentMethod === "stripe" ? "Continue to Stripe" : "Place order"}
              <Truck className="h-4 w-4" aria-hidden />
            </button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-forest" aria-hidden />
              Card details are handled by Stripe; GreenBasket never stores them.
            </p>
          </form>

          <aside className="rounded-[1.75rem] border border-line/80 bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-lg font-bold text-forest">Order summary</h2>
            <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3">
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-cream">
                    <Image src={item.image} alt={item.name} fill sizes="48px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-forest">{item.name}</span>
                    <span className="block truncate text-xs text-muted">{item.storeName} · {item.quantity} × {formatTaka(item.discountedPrice)}</span>
                  </span>
                  <span className="text-sm font-bold text-forest">{formatTaka(item.discountedPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-muted">Subtotal ({totalItems} items)</dt><dd className="font-semibold text-forest">{formatTaka(subtotal)}</dd></div>
              <div className="flex gap-2">
                <input value={couponCode} onChange={(event) => setCouponCode(event.target.value)} placeholder="Coupon code" className="h-10 min-w-0 flex-1 rounded-xl border border-line px-3 text-sm outline-none" />
                <button type="button" disabled={couponLoading} onClick={applyCoupon} className="rounded-xl bg-orange-soft px-3 text-xs font-bold text-forest">{couponLoading ? "Checking…" : "Apply"}</button>
              </div>
              {couponDiscount > 0 ? <div className="flex justify-between gap-4"><dt className="text-muted">Coupon {appliedCoupon}</dt><dd className="font-semibold text-coral">-{formatTaka(couponDiscount)}</dd></div> : null}
              <div className="flex justify-between gap-4"><dt className="text-muted">Delivery</dt><dd className="font-semibold text-forest">{deliveryFee ? formatTaka(deliveryFee) : "Free"}</dd></div>
              <div className="flex justify-between gap-4 border-t border-line pt-3"><dt className="font-display font-bold text-forest">Estimated total</dt><dd className="font-display text-xl font-extrabold text-forest">{formatTaka(total)}</dd></div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted">Final prices and stock are verified securely by the server before your order is placed.</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
