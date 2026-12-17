"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { ROLE_LABELS, asRole } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import { ProductCard } from "./product-card";
import type { Product } from "@/lib/products";

export function WishlistBrowser() {
  const { data: session, isPending } = authClient.useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const role = session?.user ? asRole(session.user.role) : null;
  const isCustomer = Boolean(session?.user) && role === "user";

  useEffect(() => {
    if (isPending || !isCustomer) return;
    fetch("/api/bonus/wishlist", { credentials: "include" })
      .then((response) => response.json())
      .then((payload) => setProducts(payload.data?.products ?? []))
      .finally(() => setLoading(false));
  }, [isPending, isCustomer]);

  if (!isPending && !session?.user) return <Empty title="Sign in to see your wishlist" />;
  if (!isPending && session?.user && role && role !== "user") {
    return <Empty title={`Wishlist is only available for customer accounts (signed in as ${ROLE_LABELS[role]})`} />;
  }
  if (isPending || loading) return <div className="mx-auto max-w-7xl px-5 py-16">Loading wishlist…</div>;
  if (!products.length) return <Empty title="Your wishlist is empty" />;

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
      <h1 className="font-display text-3xl font-bold text-forest">My wishlist</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </div>
  );
}

function Empty({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <Heart className="mx-auto h-12 w-12 text-coral" />
      <h1 className="mt-5 font-display text-2xl font-bold text-forest">{title}</h1>
    </div>
  );
}
