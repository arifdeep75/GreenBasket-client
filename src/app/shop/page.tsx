import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { ProductGridSkeleton } from "@/components/shop/product-grid";

export const metadata: Metadata = {
  title: "Shop groceries",
  description:
    "Browse fresh vegetables, fruits, dairy, bakery, pantry staples and more from neighbourhood stores on GreenBasket.",
};

function ShopFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
      <div className="h-6 w-40 animate-pulse rounded-full bg-cream-deep" />
      <div className="mt-4 h-11 w-2/3 max-w-lg animate-pulse rounded-2xl bg-cream-deep" />
      <div className="mt-8">
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<ShopFallback />}>
          <ShopBrowser />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
