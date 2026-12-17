"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { asRole } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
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
  canUseCart: boolean;
  totalItems: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
};

const LEGACY_STORAGE_KEY = "greenbasket.cart.v1";
const GUEST_STORAGE_KEY = "greenbasket.cart.guest.v1";
const USER_STORAGE_PREFIX = "greenbasket.cart.user.";
const MAX_PER_ITEM = 20;

const CartContext = createContext<CartContextValue | null>(null);

function userStorageKey(userId: string): string {
  return `${USER_STORAGE_PREFIX}${userId}.v1`;
}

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

function readStoredCart(key: string): CartItem[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

function writeStoredCart(key: string, items: CartItem[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Storage can be full or disabled (private mode); keep the in-memory basket working.
  }
}

function removeStoredCart(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore unavailable storage.
  }
}

async function readCartApiResponse(response: Response, fallbackMessage: string): Promise<CartItem[]> {
  const payload = (await response.json().catch(() => ({}))) as {
    success?: boolean;
    message?: string;
    data?: { items?: unknown };
  };
  if (!response.ok || !payload.success || !Array.isArray(payload.data?.items)) {
    throw new Error(payload.message || fallbackMessage);
  }
  return payload.data.items.filter(isCartItem);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = user ? asRole(user.role) : null;
  const canUseCart = !user || role === "user";

  const ownerKey = isPending
    ? "pending"
    : !user
      ? "guest"
      : role === "user"
        ? `user:${user.id}`
        : "restricted";

  const [items, setItems] = useState<CartItem[]>([]);
  const [hydratedOwner, setHydratedOwner] = useState<string | null>(null);
  const itemsRef = useRef<CartItem[]>([]);
  const ownerKeyRef = useRef<string>(ownerKey);

  useEffect(() => {
    itemsRef.current = items;
    ownerKeyRef.current = ownerKey;
  }, [items, ownerKey]);

  const hydrated = hydratedOwner === ownerKey && ownerKey !== "pending";

  useEffect(() => {
    removeStoredCart(LEGACY_STORAGE_KEY);
  }, []);

  useEffect(() => {
    if (ownerKey === "pending") {
      return;
    }

    if (ownerKey === "restricted") {
      const timer = window.setTimeout(() => {
        setItems([]);
        setHydratedOwner("restricted");
      }, 0);
      return () => window.clearTimeout(timer);
    }

    if (ownerKey === "guest") {
      const timer = window.setTimeout(() => {
        const guestItems = readStoredCart(GUEST_STORAGE_KEY);
        setItems(guestItems);
        setHydratedOwner("guest");
      }, 0);
      return () => window.clearTimeout(timer);
    }

    // Authenticated customer: load from backend (and merge guest items once if present).
    const customerId = user!.id;
    const cacheKey = userStorageKey(customerId);
    const cachedItems = readStoredCart(cacheKey);
    const guestItems = readStoredCart(GUEST_STORAGE_KEY);

    let cancelled = false;

    async function syncCustomerCart() {
      setItems(cachedItems);
      try {
        let serverItems: CartItem[];
        if (guestItems.length > 0) {
          const response = await fetch("/api/cart/merge", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: guestItems.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
              })),
            }),
          });
          serverItems = await readCartApiResponse(response, "Couldn't sync your cart.");
          removeStoredCart(GUEST_STORAGE_KEY);
        } else {
          const response = await fetch("/api/cart", {
            credentials: "include",
            cache: "no-store",
          });
          serverItems = await readCartApiResponse(response, "Couldn't load your cart.");
        }

        if (cancelled) return;
        setItems(serverItems);
        writeStoredCart(cacheKey, serverItems);
      } catch {
        // Keep per-user cached items if offline/transiently unreachable.
      } finally {
        if (!cancelled) {
          setHydratedOwner(ownerKey);
        }
      }
    }

    void syncCustomerCart();

    return () => {
      cancelled = true;
    };
  }, [ownerKey, user]);

  useEffect(() => {
    if (!hydrated) return;
    if (ownerKey === "guest") {
      writeStoredCart(GUEST_STORAGE_KEY, items);
    } else if (ownerKey.startsWith("user:") && user?.id) {
      writeStoredCart(userStorageKey(user.id), items);
    }
  }, [items, hydrated, ownerKey, user?.id]);

  const refreshCustomerCart = useCallback(async (expectedOwner: string) => {
    try {
      const response = await fetch("/api/cart", {
        credentials: "include",
        cache: "no-store",
      });
      const serverItems = await readCartApiResponse(response, "Couldn't refresh your cart.");
      if (ownerKeyRef.current === expectedOwner) {
        setItems(serverItems);
      }
    } catch {
      // Ignore refresh failure.
    }
  }, []);

  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      const currentOwner = ownerKeyRef.current;
      if (currentOwner === "restricted") {
        toast.error("Only customer accounts can add items to a cart.");
        return;
      }
      if (currentOwner === "pending") {
        toast.info("Checking your account session. Please try again in a moment.");
        return;
      }

      if (!product.inStock || product.stock <= 0) {
        toast.error(`${product.name} is out of stock right now.`);
        return;
      }

      const safeQuantity = Math.max(1, Math.floor(quantity));
      const maxAllowed = Math.max(1, Math.min(product.stock, MAX_PER_ITEM));
      const existing = itemsRef.current.find((item) => item.productId === product.id);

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

      if (currentOwner.startsWith("user:")) {
        void fetch("/api/cart/items", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id, quantity: safeQuantity }),
        })
          .then((res) => readCartApiResponse(res, "Couldn't update your cart."))
          .then((serverItems) => {
            if (ownerKeyRef.current === currentOwner) {
              setItems(serverItems);
            }
          })
          .catch((cause: unknown) => {
            toast.error(
              cause instanceof Error ? cause.message : "Couldn't save item to your cart.",
            );
            void refreshCustomerCart(currentOwner);
          });
      }
    },
    [refreshCustomerCart],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      const currentOwner = ownerKeyRef.current;
      if (currentOwner === "restricted" || currentOwner === "pending") return;
      if (!Number.isFinite(quantity) || quantity <= 0) return;

      const target = itemsRef.current.find((item) => item.productId === productId);
      if (!target) return;

      const maxAllowed = Math.min(target.stock, MAX_PER_ITEM);
      const nextQuantity = Math.min(Math.floor(quantity), Math.max(1, maxAllowed));

      setItems((current) =>
        current.map((item) =>
          item.productId === productId ? { ...item, quantity: nextQuantity } : item,
        ),
      );

      if (currentOwner.startsWith("user:")) {
        void fetch(`/api/cart/items/${encodeURIComponent(productId)}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: nextQuantity }),
        })
          .then((res) => readCartApiResponse(res, "Couldn't update cart quantity."))
          .then((serverItems) => {
            if (ownerKeyRef.current === currentOwner) {
              setItems(serverItems);
            }
          })
          .catch((cause: unknown) => {
            toast.error(
              cause instanceof Error ? cause.message : "Couldn't update cart quantity.",
            );
            void refreshCustomerCart(currentOwner);
          });
      }
    },
    [refreshCustomerCart],
  );

  const removeItem = useCallback(
    (productId: string) => {
      const currentOwner = ownerKeyRef.current;
      if (currentOwner === "restricted" || currentOwner === "pending") return;

      setItems((current) => current.filter((item) => item.productId !== productId));

      if (currentOwner.startsWith("user:")) {
        void fetch(`/api/cart/items/${encodeURIComponent(productId)}`, {
          method: "DELETE",
          credentials: "include",
        })
          .then((res) => readCartApiResponse(res, "Couldn't remove item from your cart."))
          .then((serverItems) => {
            if (ownerKeyRef.current === currentOwner) {
              setItems(serverItems);
            }
          })
          .catch(() => {
            void refreshCustomerCart(currentOwner);
          });
      }
    },
    [refreshCustomerCart],
  );

  const clearCart = useCallback(() => {
    const currentOwner = ownerKeyRef.current;
    if (currentOwner === "restricted" || currentOwner === "pending") {
      setItems([]);
      return;
    }

    setItems([]);

    if (currentOwner === "guest") {
      removeStoredCart(GUEST_STORAGE_KEY);
      return;
    }

    if (currentOwner.startsWith("user:")) {
      void fetch("/api/cart", {
        method: "DELETE",
        credentials: "include",
      }).catch(() => undefined);
    }
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const visibleItems = canUseCart && hydrated ? items : [];
    const totalItems = visibleItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = visibleItems.reduce(
      (sum, item) => sum + item.discountedPrice * item.quantity,
      0,
    );

    return {
      items: visibleItems,
      hydrated,
      canUseCart,
      totalItems,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      isInCart: (productId: string) =>
        canUseCart && visibleItems.some((item) => item.productId === productId),
    };
  }, [items, hydrated, canUseCart, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider.");
  }
  return context;
}
