"use client";

import { Suspense } from "react";
import { Toaster } from "sonner";
import { GroceryAssistant } from "@/components/ai/grocery-assistant";
import { CartProvider } from "@/components/providers/cart-provider";
import { WishlistProvider } from "@/components/providers/wishlist-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <WishlistProvider>
        {children}
      <Suspense fallback={null}>
        <GroceryAssistant />
      </Suspense>
      <Toaster
        position="top-center"
        richColors
        closeButton
        toastOptions={{
          style: {
            fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
            borderRadius: "16px",
            border: "1px solid var(--color-line)",
          },
        }}
      />
      </WishlistProvider>
    </CartProvider>
  );
}
