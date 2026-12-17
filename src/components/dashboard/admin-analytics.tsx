"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CreditCard,
  PieChart,
  RefreshCw,
  Store,
  Tags,
  TrendingUp,
} from "lucide-react";
import { formatTaka } from "@/lib/products";
import {
  ChartSkeleton,
  MonthlyTrendCard,
  RankedBarsCard,
  StatusDonutCard,
  formatCompactTaka,
  type StatusSlice,
  type TrendPoint,
} from "./charts";

type AdminAnalyticsData = {
  trend: TrendPoint[];
  orderStatus: StatusSlice[];
  storePerformance: {
    storeId: string;
    storeName: string;
    orders: number;
    orderValue: number;
    paidRevenue: number;
  }[];
  categorySales: { category: string; units: number; revenue: number }[];
  topProducts: { name: string; units: number; revenue: number }[];
  paymentMethods: { method: string; label: string; transactions: number; amount: number }[];
};

async function fetchAdminAnalytics(): Promise<AdminAnalyticsData> {
  const response = await fetch("/api/analytics/admin", {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: AdminAnalyticsData;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Marketplace analytics couldn't be loaded.");
  }
  return payload.data;
}

export function AdminAnalytics() {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchAdminAnalytics()
      .then((analytics) => {
        if (cancelled) return;
        setData(analytics);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Marketplace analytics couldn't be loaded.");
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.025em] text-forest">
            Marketplace analytics
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Aggregated with MongoDB pipelines across orders, products, stores and payments.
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
          title="Paid revenue trend"
          subtitle="Revenue from successful payments over the last 6 months, with total order volume."
          data={data.trend}
          metric="revenue"
          metricLabel="paid revenue"
          emptyText="No paid revenue in the last 6 months yet. Completed Stripe payments and paid orders will appear here."
        />
        <StatusDonutCard
          title="Orders by status"
          subtitle="How every order in the marketplace is currently progressing."
          data={data.orderStatus}
          icon={PieChart}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RankedBarsCard
          title="Top stores by order value"
          subtitle="The five stores with the highest non-cancelled order value."
          icon={Store}
          items={data.storePerformance.map((store) => ({
            label: store.storeName,
            value: store.orderValue,
            caption: `${store.orders} ${store.orders === 1 ? "order" : "orders"} • paid ${formatCompactTaka(store.paidRevenue)}`,
          }))}
          emptyText="No store orders yet. Store performance will appear after the first order."
        />
        <RankedBarsCard
          title="Sales by category"
          subtitle="Order value grouped by product category across all stores."
          icon={Tags}
          items={data.categorySales.map((category) => ({
            label: category.category,
            value: category.revenue,
            caption: `${category.units} ${category.units === 1 ? "unit" : "units"}`,
          }))}
          emptyText="Category sales will appear once customers start ordering."
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RankedBarsCard
          title="Best-selling products"
          subtitle="Products with the highest sold quantity across non-cancelled orders."
          icon={TrendingUp}
          items={data.topProducts.map((product) => ({
            label: product.name,
            value: product.units,
            caption: formatTaka(product.revenue),
          }))}
          formatValue={(value) => `${value} ${value === 1 ? "unit" : "units"}`}
          emptyText="No product sales yet. Your best sellers will be ranked here."
        />
        <RankedBarsCard
          title="Payment methods"
          subtitle="Successful payments grouped by the method customers used."
          icon={CreditCard}
          items={data.paymentMethods.map((method) => ({
            label: method.label,
            value: method.amount,
            caption: `${method.transactions} ${method.transactions === 1 ? "payment" : "payments"}`,
          }))}
          emptyText="No successful online payments yet. Cash on delivery orders show up here once marked as paid."
          barClassName="bg-gradient-to-r from-orange to-fresh"
        />
      </div>
    </div>
  );
}
