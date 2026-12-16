"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Banknote,
  Boxes,
  CircleCheck,
  ClipboardList,
  Clock3,
  PackageCheck,
  RefreshCw,
  Store,
  type LucideIcon,
} from "lucide-react";
import { formatTaka } from "@/lib/products";

type ManagerStats = {
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
};

type ManagerOverviewData = {
  store: { id: string; name: string } | null;
  stats?: ManagerStats;
};

async function fetchOverview(): Promise<ManagerOverviewData> {
  const response = await fetch("/api/manager/overview", {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: ManagerOverviewData;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "The server couldn't load your store overview.");
  }
  return payload.data;
}

export function ManagerOverview() {
  const [data, setData] = useState<ManagerOverviewData | null>(null);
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
        setError(cause instanceof Error ? cause.message : "The store overview couldn't be loaded.");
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
        <div className="mb-5 h-5 w-48 rounded-full bg-cream-deep/70" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
            <div key={item} className="h-32 rounded-[1.6rem] bg-cream-deep/70" />
          ))}
        </div>
        <span className="sr-only" role="status">Loading your store overview…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-4 rounded-[1.75rem] border border-coral/25 bg-coral-soft p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-hidden />
          <div>
            <p className="font-display font-bold text-[#7a2f1d]">We couldn&apos;t load your store overview</p>
            <p className="mt-1 text-sm text-[#8a3b26]">{error}</p>
          </div>
        </div>
        <button type="button" onClick={reload} className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream hover:bg-forest-deep">
          <RefreshCw className="h-4 w-4" aria-hidden />
          Try again
        </button>
      </div>
    );
  }

  if (!data?.store || !data.stats) {
    return (
      <div role="status" className="rounded-[1.75rem] border border-orange/30 bg-orange-soft/60 p-6">
        <div className="flex items-start gap-3">
          <Store className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden />
          <div>
            <h2 className="font-display font-bold text-forest">No store assigned yet</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Ask a GreenBasket administrator to assign a store to your manager account.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const stats: { label: string; value: number | string; icon: LucideIcon; tone: string }[] = [
    { label: "Total products", value: data.stats.totalProducts, icon: Boxes, tone: "bg-fresh-soft text-forest" },
    { label: "Available products", value: data.stats.availableProducts, icon: PackageCheck, tone: "bg-orange-soft text-forest" },
    { label: "Low stock (1-5)", value: data.stats.lowStockProducts, icon: Clock3, tone: "bg-coral-soft text-forest" },
    { label: "Out of stock", value: data.stats.outOfStockProducts, icon: Boxes, tone: "bg-coral-soft text-forest" },
    { label: "Total orders", value: data.stats.totalOrders, icon: ClipboardList, tone: "bg-fresh-soft text-forest" },
    { label: "Pending orders", value: data.stats.pendingOrders, icon: Clock3, tone: "bg-orange-soft text-forest" },
    { label: "Completed orders", value: data.stats.completedOrders, icon: CircleCheck, tone: "bg-fresh-soft text-forest" },
    { label: "Paid sales", value: formatTaka(data.stats.totalSales), icon: Banknote, tone: "bg-orange-soft text-forest" },
  ];

  return (
    <section aria-label={`${data.store.name} overview`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-forest shadow-soft">
          <Store className="h-4 w-4 text-orange" aria-hidden />
          {data.store.name}
        </div>
        <button type="button" onClick={reload} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-forest hover:bg-fresh-soft">
          <RefreshCw className="h-4 w-4" aria-hidden />
          Refresh
        </button>
      </div>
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
    </section>
  );
}
