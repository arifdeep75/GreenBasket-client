import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "My cart",
  description:
    "Review the fresh groceries in your GreenBasket cart, update quantities and see your order summary.",
};

export default function CartPage() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader />
      <main className="flex-1">
        <CartView />
      </main>
      <SiteFooter />
    </div>
  );
}
