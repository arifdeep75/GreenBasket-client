"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import type { Product } from "@/lib/products";

export type CartItem = {
  productId: string;
  name: string;
  image: string;
  unit: string;
  category: string;
  storeName: string;
  regularPrice: number;
  discountedPrice: number;
  discountPercent: number;
  hasDiscount: boolean;
  stock: number;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  totalItems: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
};

const STORAGE_KEY = "greenbasket.cart.v1";
const MAX_PER_ITEM = 20;

const CartContext = createContext<CartContextValue | null>(null);

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    typeof item.discountedPrice === "number" &&
    typeof item.quantity === "number" &&
    item.quantity > 0
  );
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Read persisted items just after paint so server and client markup match.
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setItems(parsed.filter(isCartItem));
          }
        }
      } catch {
        // Ignore corrupted or unavailable storage; the basket simply starts empty.
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be full or disabled (private mode); keep the in-memory basket working.
    }
  }, [items, hydrated]);

  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      if (!product.inStock || product.stock <= 0) {
        toast.error(`${product.name} is out of stock right now.`);
        return;
      }

      const safeQuantity = Math.max(1, Math.floor(quantity));
      const maxAllowed = Math.max(1, Math.min(product.stock, MAX_PER_ITEM));
      const existing = items.find((item) => item.productId === product.id);

      if (existing && existing.quantity >= maxAllowed) {
        toast.info(
          `You already have the maximum available stock of ${product.name} in your basket.`,
        );
        return;
      }

      setItems((current) => {
        const currentItem = current.find((item) => item.productId === product.id);

        if (currentItem) {
          const nextQuantity = Math.min(currentItem.quantity + safeQuantity, maxAllowed);
          return current.map((item) =>
            item.productId === product.id
              ? {
                  ...item,
                  quantity: nextQuantity,
                  stock: product.stock,
                  discountedPrice: product.discountedPrice,
                  regularPrice: product.regularPrice,
                  discountPercent: product.discountPercent,
                  hasDiscount: product.hasDiscount,
                }
              : item,
          );
        }

        const newItem: CartItem = {
          productId: product.id,
          name: product.name,
          image: product.image,
          unit: product.unit,
          category: product.category,
          storeName: product.storeName,
          regularPrice: product.regularPrice,
          discountedPrice: product.discountedPrice,
          discountPercent: product.discountPercent,
          hasDiscount: product.hasDiscount,
          stock: product.stock,
          quantity: Math.min(safeQuantity, maxAllowed),
        };

        return [...current, newItem];
      });

      toast.success(`${product.name} added to your basket.`);
    },
    [items],
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) =>
      current.map((item) => {
        if (item.productId !== productId) return item;
        if (!Number.isFinite(quantity) || quantity <= 0) return item;
        const maxAllowed = Math.min(item.stock, MAX_PER_ITEM);
        return { ...item, quantity: Math.min(Math.floor(quantity), Math.max(1, maxAllowed)) };
      }),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + item.discountedPrice * item.quantity,
      0,
    );

    return {
      items,
      hydrated,
      totalItems,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      isInCart: (productId: string) => items.some((item) => item.productId === productId),
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider.");
  }
  return context;
}
