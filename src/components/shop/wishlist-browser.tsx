"use client";

import Link from "next/link";
import { AlertCircle, Heart, RefreshCw } from "lucide-react";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { ROLE_LABELS, asRole } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import { ProductCard } from "./product-card";

export function WishlistBrowser() {
  const { data: session, isPending } = authClient.useSession();
  const { products, loading, error, refresh } = useWishlist();

  const role = session?.user ? asRole(session.user.role) : null;

  if (!isPending && !session?.user) {
    return (
      <Empty
        title="Sign in to see your wishlist"
        actionLabel="Sign in"
        actionHref="/login?next=%2Fwishlist"
      />
    );
  }

  if (!isPending && session?.user && role && role !== "user") {
    return (
      <Empty
        title={`Wishlist is only available for customer accounts (signed in as ${ROLE_LABELS[role]})`}
      />
    );
  }

  if (isPending || loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div aria-hidden className="animate-pulse">
          <div className="h-9 w-48 rounded-2xl bg-cream-deep" />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-80 rounded-[1.75rem] bg-white" />
            ))}
          </div>
        </div>
        <span className="sr-only" role="status">
          Loading wishlist…
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-[1.75rem] border border-coral/25 bg-coral-soft p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-start gap-2 text-sm text-[#7a2f1d]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {error}
          </p>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-cream hover:bg-forest-deep"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!products.length) {
    return (
      <Empty
        title="Your wishlist is empty"
        actionLabel="Browse groceries"
        actionHref="/shop"
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
      <h1 className="font-display text-3xl font-bold text-forest">My wishlist</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

function Empty({
  title,
  actionLabel,
  actionHref,
}: {
  title: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <Heart className="mx-auto h-12 w-12 text-coral" aria-hidden />
      <h1 className="mt-5 font-display text-2xl font-bold text-forest">{title}</h1>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream hover:bg-forest-deep"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
