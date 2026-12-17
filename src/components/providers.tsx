"use client";

import { Toaster } from "sonner";
import { GroceryAssistant } from "@/components/ai/grocery-assistant";
import { CartProvider } from "@/components/providers/cart-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      {children}
      <GroceryAssistant />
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
    </CartProvider>
  );
}
