import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductDetail } from "@/components/shop/product-detail";

export const metadata: Metadata = {
  title: "Product details",
  description:
    "View full product details, store information, pricing and availability on GreenBasket.",
};

function ProductFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
      <div aria-hidden className="animate-pulse">
        <div className="h-4 w-56 rounded-full bg-cream-deep" />
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="aspect-[4/3.4] rounded-[2.25rem] bg-cream-deep" />
          <div className="space-y-4 py-2">
            <div className="h-6 w-32 rounded-full bg-cream-deep/80" />
            <div className="h-11 w-4/5 rounded-2xl bg-cream-deep" />
            <div className="h-4 w-full rounded-full bg-cream-deep/70" />
            <div className="h-12 w-full rounded-full bg-cream-deep" />
          </div>
        </div>
      </div>
      <span role="status" className="sr-only">
        Loading product…
      </span>
    </div>
  );
}

async function ProductRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetail productId={id} />;
}

function HeaderFallback() {
  return (
    <div aria-hidden className="sticky top-0 z-50 border-b border-line/70 bg-cream/95">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <span className="h-11 w-11 rounded-2xl bg-forest" />
        <span className="h-11 w-28 rounded-2xl bg-white" />
      </div>
    </div>
  );
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main className="flex-1">
        <Suspense fallback={<ProductFallback />}>
          <ProductRoute params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
