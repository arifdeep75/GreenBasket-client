"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  PackageCheck,
  PieChart,
  RefreshCw,
  ShoppingBasket,
  Store,
  Wallet,
} from "lucide-react";
import { formatTaka } from "@/lib/products";
import {
  ChartSkeleton,
  MonthlyTrendCard,
  StatusDonutCard,
  type StatusSlice,
  type TrendPoint,
} from "./charts";

type CustomerAnalyticsData = {
  trend: TrendPoint[];
  orderStatus: StatusSlice[];
  summary: {
    totalOrders: number;
    totalSpent: number;
    totalItems: number;
    storesOrderedFrom: number;
  };
};

async function fetchCustomerAnalytics(): Promise<CustomerAnalyticsData> {
  const response = await fetch("/api/analytics/customer", {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: CustomerAnalyticsData;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Your spending analytics couldn't be loaded.");
  }
  return payload.data;
}

export function CustomerAnalytics() {
  const [data, setData] = useState<CustomerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchCustomerAnalytics()
      .then((analytics) => {
        if (cancelled) return;
        setData(analytics);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof Error ? cause.message : "Your spending analytics couldn't be loaded.",
        );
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

  const summaryCards = [
    {
      label: "Orders placed",
      value: `${data.summary.totalOrders}`,
      caption: data.summary.totalOrders === 1 ? "active order" : "active orders",
      icon: PackageCheck,
    },
    {
      label: "Total spent",
      value: formatTaka(data.summary.totalSpent),
      caption: "across non-cancelled orders",
      icon: Wallet,
    },
    {
      label: "Items bought",
      value: `${data.summary.totalItems}`,
      caption: data.summary.totalItems === 1 ? "item in total" : "items in total",
      icon: ShoppingBasket,
    },
    {
      label: "Stores ordered from",
      value: `${data.summary.storesOrderedFrom}`,
      caption: data.summary.storesOrderedFrom === 1 ? "local store" : "local stores",
      icon: Store,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.025em] text-forest">
            My spending insights
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Built from MongoDB aggregation pipelines over your GreenBasket orders.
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

      <div className={`grid gap-3 sm:grid-cols-2 xl:grid-cols-4 ${loading ? "opacity-60" : ""}`}>
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="rounded-[1.5rem] border border-line/80 bg-white p-5 shadow-soft"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted">
                {card.label}
              </p>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-fresh-soft text-forest">
                <card.icon className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-forest">
              {card.value}
            </p>
            <p className="mt-0.5 text-xs text-muted">{card.caption}</p>
          </div>
        ))}
      </div>

      <div className={`grid gap-4 lg:grid-cols-[1.25fr_0.75fr] ${loading ? "opacity-60" : ""}`}>
        <MonthlyTrendCard
          title="Monthly spending"
          subtitle="Your order value across non-cancelled orders over the last 6 months."
          data={data.trend}
          metric="revenue"
          metricLabel="spending"
          emptyText="No orders in the last 6 months yet. Your monthly grocery spending will appear here."
        />
        <StatusDonutCard
          title="Your orders by status"
          subtitle="Where each of your orders stands right now."
          data={data.orderStatus}
          icon={PieChart}
        />
      </div>
    </div>
  );
}
