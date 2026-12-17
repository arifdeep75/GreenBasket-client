import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutResult } from "@/components/checkout/checkout-result";

export const metadata: Metadata = {
  title: "Payment cancelled",
  description: "Your GreenBasket payment was cancelled. Your cart is still saved.",
  robots: { index: false, follow: false },
};

function CallbackSkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-3xl animate-pulse px-5 py-16">
      <div className="mx-auto h-16 w-16 rounded-2xl bg-cream-deep" />
      <div className="mx-auto mt-5 h-8 w-64 rounded-xl bg-cream-deep" />
      <span className="sr-only" role="status">
        Cancelling your payment…
      </span>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<CallbackSkeleton />}>
      <CheckoutResult defaultState="cancelled" />
    </Suspense>
  );
}
