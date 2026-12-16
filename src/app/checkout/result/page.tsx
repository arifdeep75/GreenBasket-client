import { Suspense } from "react";
import { CheckoutResult } from "@/components/checkout/checkout-result";

function CheckoutResultSkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-3xl animate-pulse px-5 py-16">
      <div className="mx-auto h-16 w-16 rounded-2xl bg-cream-deep" />
      <div className="mx-auto mt-5 h-8 w-64 rounded-xl bg-cream-deep" />
      <span className="sr-only" role="status">Checking your order…</span>
    </div>
  );
}

export default function CheckoutResultPage() {
  return (
    <Suspense fallback={<CheckoutResultSkeleton />}>
      <CheckoutResult />
    </Suspense>
  );
}
