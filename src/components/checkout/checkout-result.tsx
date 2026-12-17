"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  RefreshCw,
  ShoppingBasket,
  XCircle,
} from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { asRole, dashboardPath } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import { formatTaka } from "@/lib/products";

type CheckoutSummary = {
  checkoutId: string;
  paymentMethod: "stripe" | "cash_on_delivery" | "sslcommerz";
  paymentStatus: "paid" | "unpaid" | "failed" | "cancelled";
  amount: number;
  deliveryFee: number;
  orders: {
    orderNumber: string;
    storeName: string;
    totalAmount: number;
    status: string;
    paymentStatus: string;
  }[];
};

async function fetchCheckout(checkoutId: string): Promise<CheckoutSummary> {
  const response = await fetch(`/api/payments/checkout/${encodeURIComponent(checkoutId)}`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: CheckoutSummary;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Your order status couldn't be checked.");
  }
  return payload.data;
}

export type PaymentCallbackState = "success" | "failed" | "cancelled";

/**
 * Tell the server which payment callback route the visitor landed on. For
 * Stripe checkouts this verifies or expires the Checkout Session and updates
 * the payment/order status before the summary below is loaded.
 */
async function syncStripeCallback(state: PaymentCallbackState, checkoutId: string) {
  const endpoint =
    state === "cancelled" ? "/api/payments/stripe/cancel" : "/api/payments/stripe/confirm";
  try {
    await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ checkoutId }),
    });
  } catch {
    // The checkout summary request below still reports the latest stored status.
  }
}

export function CheckoutResult({ defaultState }: { defaultState?: PaymentCallbackState }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const checkoutId = searchParams.get("checkout");
  const initialState = defaultState ?? searchParams.get("state");
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const { clearCart } = useCart();
  const [data, setData] = useState<CheckoutSummary | null>(null);
  const [loading, setLoading] = useState(Boolean(checkoutId));
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const isNonCustomer = Boolean(session?.user) && asRole(session?.user?.role) !== "user";

  useEffect(() => {
    if (!sessionPending && isNonCustomer) {
      router.replace(dashboardPath(session?.user?.role));
    }
  }, [sessionPending, isNonCustomer, session?.user?.role, router]);

  useEffect(() => {
    if (!checkoutId || sessionPending || isNonCustomer) return;

    let cancelled = false;

    async function loadSummary() {
      try {
        if (defaultState) {
          await syncStripeCallback(defaultState, checkoutId as string);
        }
        if (cancelled) return;

        const summary = await fetchCheckout(checkoutId as string);
        if (cancelled) return;
        setData(summary);
        setError(null);
        if (summary.paymentMethod === "cash_on_delivery" || summary.paymentStatus === "paid") {
          clearCart();
        }
      } catch (cause) {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Your order status couldn't be checked.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadSummary();

    return () => {
      cancelled = true;
    };
  }, [checkoutId, reloadKey, clearCart, defaultState, sessionPending, isNonCustomer]);

  const checkAgain = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  if (sessionPending || isNonCustomer || (checkoutId && loading)) {
    return (
      <div aria-hidden className="mx-auto max-w-3xl animate-pulse px-5 py-16 sm:px-8">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-cream-deep" />
        <div className="mx-auto mt-5 h-8 w-64 rounded-xl bg-cream-deep" />
        <div className="mx-auto mt-3 h-4 max-w-md rounded-full bg-cream-deep/70" />
        <span className="sr-only" role="status">Checking your payment and order…</span>
      </div>
    );
  }

  const isPlaced =
    data?.paymentMethod === "cash_on_delivery" || data?.paymentStatus === "paid";
  const isCancelled = data?.paymentStatus === "cancelled" || initialState === "cancelled";
  const isFailed = data?.paymentStatus === "failed" || initialState === "failed";
  const isWaiting =
    !isPlaced &&
    data?.paymentMethod !== "cash_on_delivery" &&
    data?.paymentStatus === "unpaid" &&
    !isCancelled &&
    !isFailed;

  return (
    <section className="bg-cream px-5 py-14 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-line/80 bg-white p-6 text-center shadow-card sm:p-10">
        {isPlaced ? (
          <>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-fresh-soft text-forest">
              <CheckCircle2 className="h-8 w-8" aria-hidden />
            </span>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-fresh">Order placed</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-forest">Thank you for shopping with us!</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {data?.paymentMethod === "cash_on_delivery"
                ? "Your store orders are confirmed. Please pay the delivery person when your groceries arrive."
                : data?.paymentMethod === "stripe"
                  ? "Your Stripe payment is verified and your store orders are confirmed."
                  : "Your online payment is verified and your store orders are confirmed."}
            </p>
            {data?.orders.length ? (
              <ul className="mt-6 divide-y divide-line rounded-2xl border border-line text-left">
                {data.orders.map((order) => (
                  <li key={order.orderNumber} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <span>
                      <span className="block text-sm font-bold text-forest">{order.orderNumber}</span>
                      <span className="block text-xs text-muted">{order.storeName}</span>
                    </span>
                    <span className="text-sm font-bold text-forest">{formatTaka(order.totalAmount)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {data ? <p className="mt-4 text-sm font-semibold text-forest">Checkout total: {formatTaka(data.amount)}</p> : null}
          </>
        ) : isWaiting ? (
          <>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-orange-soft text-forest">
              <Clock3 className="h-8 w-8" aria-hidden />
            </span>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-forest">Payment is still processing</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">Your cart is unchanged. Check again in a moment before retrying payment.</p>
            <button type="button" onClick={checkAgain} className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream hover:bg-forest-deep">
              <RefreshCw className="h-4 w-4" aria-hidden />
              Check status
            </button>
          </>
        ) : (
          <>
            <span className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${isCancelled ? "bg-orange-soft text-forest" : "bg-coral-soft text-coral"}`}>
              {isCancelled ? <XCircle className="h-8 w-8" aria-hidden /> : <AlertCircle className="h-8 w-8" aria-hidden />}
            </span>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-forest">
              {error
                ? "We couldn't confirm your order"
                : isCancelled
                  ? "Payment cancelled"
                  : isFailed
                    ? "Payment wasn't completed"
                    : "No checkout was found"}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {error || "Your basket is still saved. You can try checkout again when you're ready."}
            </p>
          </>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {!isPlaced ? (
            <Link href="/cart" className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-cream hover:bg-forest-deep">
              <ShoppingBasket className="h-4 w-4" aria-hidden />
              Return to cart
            </Link>
          ) : null}
          <Link href={isPlaced ? "/dashboard" : "/shop"} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-semibold text-forest hover:bg-fresh-soft">
            {isPlaced ? "View dashboard" : "Continue shopping"}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
