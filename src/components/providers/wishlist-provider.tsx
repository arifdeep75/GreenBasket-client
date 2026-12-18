"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { asRole } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import type { Product } from "@/lib/products";

type WishlistContextValue = {
  products: Product[];
  loading: boolean;
  error: string | null;
  isSaved: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  refresh: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const isCustomer = Boolean(user) && asRole(user?.role) === "user";

  const [products, setProducts] = useState<Product[]>([]);
  const [loadedForUser, setLoadedForUser] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const userId = isCustomer && user ? user.id : null;

  useEffect(() => {
    if (isPending || !userId) return;

    let cancelled = false;
    fetch("/api/bonus/wishlist", { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        const payload = (await response.json()) as {
          success?: boolean;
          message?: string;
          data?: { products?: Product[] };
        };
        if (!response.ok || !payload.success) {
          throw new Error(payload.message || "Wishlist couldn't be loaded.");
        }
        return payload.data?.products ?? [];
      })
      .then((list) => {
        if (cancelled) return;
        setProducts(list);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Wishlist couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoadedForUser(userId);
      });

    return () => {
      cancelled = true;
    };
  }, [isPending, userId, reloadKey]);

  const refresh = useCallback(() => {
    setLoadedForUser(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const savedIds = useMemo(
    () => (isCustomer ? new Set(products.map((item) => item.id)) : new Set<string>()),
    [isCustomer, products],
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (!user) {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (!isCustomer) return;

      const currentlySaved = savedIds.has(product.id);
      const method = currentlySaved ? "DELETE" : "PUT";

      setProducts((current) =>
        currentlySaved
          ? current.filter((item) => item.id !== product.id)
          : current.some((item) => item.id === product.id)
            ? current
            : [product, ...current],
      );

      try {
        const response = await fetch(`/api/bonus/wishlist/${encodeURIComponent(product.id)}`, {
          method,
          credentials: "include",
        });
        if (!response.ok) {
          throw new Error("Wishlist couldn't be updated.");
        }
        toast.success(
          currentlySaved
            ? `${product.name} removed from wishlist.`
            : `${product.name} saved to wishlist.`,
        );
      } catch (cause) {
        toast.error(cause instanceof Error ? cause.message : "Wishlist couldn't be updated.");
        refresh();
      }
    },
    [user, isCustomer, savedIds, router, refresh],
  );

  const loading = Boolean(isCustomer && userId && loadedForUser !== userId);

  const value = useMemo<WishlistContextValue>(
    () => ({
      products: isCustomer ? products : [],
      loading,
      error: isCustomer ? error : null,
      isSaved: (productId: string) => savedIds.has(productId),
      toggleWishlist,
      refresh,
    }),
    [products, loading, isCustomer, error, savedIds, toggleWishlist, refresh],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used inside a WishlistProvider.");
  }
  return context;
}
