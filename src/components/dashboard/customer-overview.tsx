"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CircleCheck,
  Clock3,
  RefreshCw,
  ShoppingBasket,
  Truck,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { formatTaka } from "@/lib/products";

type CustomerStats = {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
};

type RecentOrder = {
  id: string;
  orderNumber: string;
  storeName: string;
  orderDate: string | null;
  totalAmount: number;
  paymentStatus: string;
  status: string;
};

type CustomerOverviewData = {
  stats: CustomerStats;
  recentOrders: RecentOrder[];
};

async function fetchOverview(): Promise<CustomerOverviewData> {
  const response = await fetch("/api/customer/overview", {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: CustomerOverviewData;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "The server couldn't load your order overview.");
  }
  return payload.data;
}

function formatOrderDate(value: string | null): string {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function statusLabel(status: string): string {
  return status.replaceAll("_", " ");
}

export function CustomerOverview() {
  const [data, setData] = useState<CustomerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchOverview()
      .then((overview) => {
        if (cancelled) return;
        setData(overview);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "The order overview couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  if (loading) {
    return (
      <div aria-hidden className="animate-pulse">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-32 rounded-[1.6rem] bg-cream-deep/70" />
          ))}
        </div>
        <div className="mt-6 h-64 rounded-[1.75rem] bg-cream-deep/60" />
        <span className="sr-only" role="status">Loading your order overview…</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="flex flex-col items-start gap-4 rounded-[1.75rem] border border-coral/25 bg-coral-soft p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-hidden />
          <div>
            <p className="font-display font-bold text-[#7a2f1d]">We couldn&apos;t load your order overview</p>
            <p className="mt-1 text-sm text-[#8a3b26]">{error ?? "Please try again."}</p>
          </div>
        </div>
        <button type="button" onClick={reload} className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream hover:bg-forest-deep">
          <RefreshCw className="h-4 w-4" aria-hidden />
          Try again
        </button>
      </div>
    );
  }

  const stats: { label: string; value: number; icon: LucideIcon; tone: string }[] = [
    { label: "Total orders", value: data.stats.totalOrders, icon: ShoppingBasket, tone: "bg-fresh-soft text-forest" },
    { label: "Pending orders", value: data.stats.pendingOrders, icon: Clock3, tone: "bg-orange-soft text-forest" },
    { label: "Completed orders", value: data.stats.completedOrders, icon: CircleCheck, tone: "bg-fresh-soft text-forest" },
    { label: "Cancelled orders", value: data.stats.cancelledOrders, icon: XCircle, tone: "bg-coral-soft text-forest" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article key={stat.label} className="rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft">
              <span className={`grid h-11 w-11 place-items-center rounded-2xl ${stat.tone}`}>
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] text-forest">{stat.value}</p>
              <p className="mt-1 text-sm font-medium text-muted">{stat.label}</p>
            </article>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
        <div className="flex items-center justify-between gap-4 border-b border-line/70 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">Recent orders</h2>
            <p className="mt-0.5 text-xs text-muted">Your latest order updates</p>
          </div>
          <button type="button" onClick={reload} aria-label="Refresh order overview" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-forest hover:bg-fresh-soft">
            <RefreshCw className="h-4 w-4" aria-hidden />
          </button>
        </div>

        {data.recentOrders.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-fresh-soft text-forest">
              <ShoppingBasket className="h-6 w-6" aria-hidden />
            </span>
            <p className="mt-4 font-display font-bold text-forest">No orders yet</p>
            <p className="mt-1 text-sm text-muted">Your placed orders and their live statuses will appear here.</p>
            <Link href="/shop" className="mt-4 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream hover:bg-forest-deep">
              Browse groceries
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line/70">
            {data.recentOrders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center gap-3 px-5 py-4 sm:flex-nowrap sm:px-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-orange-soft text-forest">
                  <Truck className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-forest">{order.orderNumber}</p>
                  <p className="truncate text-xs text-muted">{order.storeName} · {formatOrderDate(order.orderDate)}</p>
                </div>
                <span className="rounded-full bg-fresh-soft px-3 py-1 text-xs font-bold capitalize text-forest">{statusLabel(order.status)}</span>
                <div className="ml-auto text-right sm:ml-0">
                  <p className="text-sm font-bold text-forest">{formatTaka(order.totalAmount)}</p>
                  <p className="text-xs capitalize text-muted">{statusLabel(order.paymentStatus)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
