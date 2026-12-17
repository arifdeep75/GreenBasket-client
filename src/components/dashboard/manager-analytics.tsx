"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Boxes,
  PackageSearch,
  PieChart,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { formatTaka } from "@/lib/products";
import {
  ChartSkeleton,
  MonthlyTrendCard,
  RankedBarsCard,
  StatusDonutCard,
  type StatusSlice,
  type TrendPoint,
} from "./charts";

type ManagerAnalyticsData = {
  store: { id: string; name: string } | null;
  trend: TrendPoint[];
  orderStatus: StatusSlice[];
  topProducts: { name: string; units: number; revenue: number }[];
  lowStock: { id: string; name: string; stock: number; unit: string }[];
  availability: { available: number; lowStock: number; outOfStock: number };
};

async function fetchManagerAnalytics(): Promise<ManagerAnalyticsData> {
  const response = await fetch("/api/analytics/manager", {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: ManagerAnalyticsData;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Store analytics couldn't be loaded.");
  }
  return payload.data;
}

export function ManagerAnalytics() {
  const [data, setData] = useState<ManagerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchManagerAnalytics()
      .then((analytics) => {
        if (cancelled) return;
        setData(analytics);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Store analytics couldn't be loaded.");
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

  if (loading && !data) {
    return <ChartSkeleton />;
  }

  if (error && !data) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-4 rounded-[1.75rem] border border-coral/25 bg-coral-soft p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-hidden />
          <div>
            <p className="font-display font-bold text-[#7a2f1d]">Analytics couldn&apos;t be loaded</p>
            <p className="mt-1 text-sm text-[#8a3b26]">{error}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={reload}
          className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream hover:bg-forest-deep"
        >
          <RefreshCw className="h-4 w-4" aria-hidden />
          Try again
        </button>
      </div>
    );
  }

  if (!data) return null;

  if (!data.store) {
    return (
      <div className="rounded-[1.75rem] border border-line/80 bg-white p-6 shadow-soft">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-fresh-soft text-forest">
            <Boxes className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-lg font-extrabold tracking-[-0.02em] text-forest">
              No active store assigned yet
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
              Analytics for your store — monthly paid sales, order status, best sellers and stock
              health — will appear here as soon as an administrator assigns an active store to
              your account.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.025em] text-forest">
            {data.store.name} analytics
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Store-scoped MongoDB aggregations across your orders, products and monthly sales.
          </p>
        </div>
        <button
          type="button"
          onClick={reload}
          className="inline-flex items-center gap-2 self-start rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-forest transition-colors hover:bg-fresh-soft sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden />
          Refresh analytics
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-coral/25 bg-coral-soft px-4 py-3 text-sm text-[#7a2f1d]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={reload}
            className="shrink-0 rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-cream"
          >
            Retry
          </button>
        </div>
      ) : null}

      <div className={`grid gap-4 lg:grid-cols-[1.25fr_0.75fr] ${loading ? "opacity-60" : ""}`}>
        <MonthlyTrendCard
          title="Monthly paid sales"
          subtitle="Paid, non-cancelled order value from your store over the last 6 months."
          data={data.trend}
          metric="revenue"
          metricLabel="paid sales"
          emptyText="No paid sales in the last 6 months yet. Paid orders from your store will build this chart."
        />
        <StatusDonutCard
          title="Orders by status"
          subtitle="Order progress for your store from pending to delivered."
          data={data.orderStatus}
          icon={PieChart}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RankedBarsCard
          title="Best-selling products"
          subtitle="Units sold across your non-cancelled store orders."
          icon={TrendingUp}
          items={data.topProducts.map((product) => ({
            label: product.name,
            value: product.units,
            caption: formatTaka(product.revenue),
          }))}
          formatValue={(value) => `${value} ${value === 1 ? "unit" : "units"}`}
          emptyText="No sales yet. Once customers order your products they'll be ranked here."
        />
        <RankedBarsCard
          title="Stock availability"
          subtitle="Active products in your store grouped by stock health."
          icon={Boxes}
          items={[
            {
              label: "Available",
              value: data.availability.available,
              caption: "more than 5 in stock",
              barClassName: "bg-gradient-to-r from-forest to-fresh",
            },
            {
              label: "Low stock",
              value: data.availability.lowStock,
              caption: "5 or fewer left",
              barClassName: "bg-gradient-to-r from-orange to-[#f7c15a]",
            },
            {
              label: "Out of stock",
              value: data.availability.outOfStock,
              caption: "needs restocking",
              barClassName: "bg-gradient-to-r from-coral to-[#f7a08a]",
            },
          ]}
          formatValue={(value) => `${value} ${value === 1 ? "product" : "products"}`}
          emptyText="Add active products to see your stock health here."
        />
      </div>

      <section className="rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-orange-soft text-[#8a5a0a]">
            <PackageSearch className="h-4.5 w-4.5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold tracking-[-0.02em] text-forest">
              Low stock alerts
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Active products with 5 or fewer units remaining — restock them before they sell out.
            </p>
          </div>
        </div>

        {data.lowStock.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-cream/70 px-4 py-3 text-xs leading-relaxed text-muted">
            All stocked products are healthy. There are no low-stock items right now.
          </p>
        ) : (
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {data.lowStock.map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-orange/25 bg-orange-soft/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-forest">{product.name}</p>
                  <p className="mt-0.5 text-xs text-muted">Sold per {product.unit}</p>
                </div>
                <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-extrabold tabular-nums text-[#8a5a0a] shadow-soft">
                  {product.stock} left
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
