"use client";

import type { LucideIcon } from "lucide-react";
import { BarChart3 } from "lucide-react";
import { formatTaka } from "@/lib/products";

export type TrendPoint = {
  key: string;
  label: string;
  revenue: number;
  orders: number;
};

export type StatusSlice = {
  status: string;
  label: string;
  count: number;
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "#F5A623",
  confirmed: "#70B744",
  processing: "#2F8F6B",
  ready_for_delivery: "#174D36",
  out_for_delivery: "#D9772E",
  delivered: "#8BAF3E",
  cancelled: "#F27657",
};

export function formatCompactTaka(value: number): string {
  if (value >= 100000) return `৳${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)}L`;
  if (value >= 1000) return `৳${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  return formatTaka(value);
}

function ChartHeader({
  title,
  subtitle,
  icon: Icon,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-fresh-soft text-forest">
        <Icon className="h-4.5 w-4.5" aria-hidden />
      </span>
      <div className="min-w-0">
        <h3 className="font-display text-base font-bold tracking-[-0.02em] text-forest">{title}</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{subtitle}</p>
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div aria-hidden className="grid animate-pulse gap-4 lg:grid-cols-[1.25fr_0.75fr]">
      <div className="h-72 rounded-[1.6rem] bg-cream-deep/55" />
      <div className="h-72 rounded-[1.6rem] bg-cream-deep/55" />
      <span className="sr-only" role="status">
        Loading dashboard analytics…
      </span>
    </div>
  );
}

export function MonthlyTrendCard({
  title,
  subtitle,
  data,
  metric = "revenue",
  metricLabel,
  emptyText,
  icon = BarChart3,
}: {
  title: string;
  subtitle: string;
  data: TrendPoint[];
  metric?: "revenue" | "orders";
  metricLabel: string;
  emptyText: string;
  icon?: LucideIcon;
}) {
  const values = data.map((point) => (metric === "revenue" ? point.revenue : point.orders));
  const max = Math.max(...values, 0);
  const totalValue = values.reduce((sum, value) => sum + value, 0);
  const formatValue = (value: number) =>
    metric === "revenue" ? formatCompactTaka(value) : `${value}`;
  const latest = data[data.length - 1];

  return (
    <section className="flex h-full flex-col rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <ChartHeader title={title} subtitle={subtitle} icon={icon} />
        <div className="hidden shrink-0 rounded-2xl bg-cream px-3.5 py-2 text-right sm:block">
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-muted">
            This month
          </p>
          <p className="mt-0.5 font-display text-lg font-extrabold tracking-[-0.02em] text-forest">
            {formatValue(latest ? (metric === "revenue" ? latest.revenue : latest.orders) : 0)}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-1 flex-col">
        {totalValue === 0 ? (
          <p className="rounded-2xl bg-cream/70 px-4 py-3 text-xs leading-relaxed text-muted">
            {emptyText}
          </p>
        ) : null}

        <ul
          aria-label={`${metricLabel} over the last ${data.length} months`}
          className="mt-auto grid h-52 grid-cols-6 items-end gap-2 sm:gap-3"
        >
          {data.map((point, index) => {
            const value = metric === "revenue" ? point.revenue : point.orders;
            const percentage = max > 0 ? Math.max(value > 0 ? 5 : 0, Math.round((value / max) * 100)) : 0;
            const isLatest = index === data.length - 1;
            return (
              <li
                key={point.key}
                aria-label={`${point.label}: ${metricLabel} ${formatValue(value)}, ${point.orders} ${point.orders === 1 ? "order" : "orders"}`}
                className="flex h-full min-w-0 flex-col items-center justify-end"
              >
                <span
                  className={`mb-1.5 text-[0.65rem] font-bold tabular-nums sm:text-xs ${
                    isLatest ? "text-forest" : "text-muted"
                  }`}
                >
                  {value > 0 ? formatValue(value) : "–"}
                </span>
                <span className="flex h-[8.5rem] w-full items-end justify-center rounded-t-xl bg-cream/60 px-1 pt-1">
                  <span
                    role="presentation"
                    title={`${point.label}: ${formatValue(value)} • ${point.orders} ${point.orders === 1 ? "order" : "orders"}`}
                    style={{ height: `${percentage}%` }}
                    className={`w-full max-w-9 rounded-t-lg transition-[height] duration-500 ${
                      isLatest
                        ? "bg-gradient-to-t from-forest to-fresh"
                        : "bg-gradient-to-t from-forest/70 to-fresh/70"
                    }`}
                  />
                </span>
                <span
                  className={`mt-2 text-[0.68rem] font-semibold ${
                    isLatest ? "text-forest" : "text-muted"
                  }`}
                >
                  {point.label}
                </span>
                <span className="text-[0.62rem] text-muted/80">
                  {point.orders} {point.orders === 1 ? "order" : "orders"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function StatusDonutCard({
  title,
  subtitle,
  data,
  icon,
}: {
  title: string;
  subtitle: string;
  data: StatusSlice[];
  icon: LucideIcon;
}) {
  const total = data.reduce((sum, slice) => sum + slice.count, 0);
  const visible = data.filter((slice) => slice.count > 0);
  const radius = 15.91549430918954;
  const segments: Array<StatusSlice & { percentage: number; dashOffset: number }> = [];
  let cursor = 25;
  for (const slice of visible) {
    const percentage = total > 0 ? (slice.count / total) * 100 : 0;
    segments.push({ ...slice, percentage, dashOffset: cursor });
    cursor -= percentage;
  }

  return (
    <section className="flex h-full flex-col rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6">
      <ChartHeader title={title} subtitle={subtitle} icon={icon} />

      <div className="mt-5 flex flex-1 flex-col items-center gap-5 sm:flex-row sm:items-center lg:flex-col xl:flex-row">
        <div className="relative h-40 w-40 shrink-0">
          <svg viewBox="0 0 42 42" role="img" aria-label={`${total} orders by status`} className="h-full w-full -rotate-90">
            <circle cx="21" cy="21" r={radius} fill="none" stroke="var(--color-cream-deep)" strokeWidth="5.2" />
            {segments.map((slice) => {
              return (
                <circle
                  key={slice.status}
                  cx="21"
                  cy="21"
                  r={radius}
                  fill="none"
                  stroke={STATUS_COLORS[slice.status] ?? "#174D36"}
                  strokeWidth="5.2"
                  strokeDasharray={`${slice.percentage} ${100 - slice.percentage}`}
                  strokeDashoffset={slice.dashOffset}
                  strokeLinecap="butt"
                >
                  <title>
                    {slice.label}: {slice.count}
                  </title>
                </circle>
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-extrabold tracking-[-0.03em] text-forest">
              {total}
            </span>
            <span className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-muted">
              {total === 1 ? "order" : "orders"}
            </span>
          </div>
        </div>

        {total === 0 ? (
          <p className="text-center text-xs leading-relaxed text-muted sm:text-left">
            No orders yet. As soon as orders start arriving, their status split will appear here.
          </p>
        ) : (
          <ul className="grid w-full min-w-0 flex-1 gap-2" aria-label="Orders by status">
            {visible.map((slice) => {
              const percentage = Math.round((slice.count / total) * 100);
              return (
                <li key={slice.status} className="flex items-center gap-2.5 text-xs">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[slice.status] ?? "#174D36" }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1 truncate font-medium text-forest">
                    {slice.label}
                  </span>
                  <span className="shrink-0 font-bold tabular-nums text-forest">{slice.count}</span>
                  <span className="w-9 shrink-0 text-right text-[0.68rem] tabular-nums text-muted">
                    {percentage}%
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

export type RankedItem = {
  label: string;
  value: number;
  caption?: string;
  barClassName?: string;
};

export function RankedBarsCard({
  title,
  subtitle,
  items,
  icon,
  formatValue = formatCompactTaka,
  emptyText,
  barClassName = "bg-gradient-to-r from-forest to-fresh",
}: {
  title: string;
  subtitle: string;
  items: RankedItem[];
  icon: LucideIcon;
  formatValue?: (value: number) => string;
  emptyText: string;
  barClassName?: string;
}) {
  const max = Math.max(...items.map((item) => item.value), 0);

  return (
    <section className="flex h-full flex-col rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6">
      <ChartHeader title={title} subtitle={subtitle} icon={icon} />

      {items.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-cream/70 px-4 py-3 text-xs leading-relaxed text-muted">
          {emptyText}
        </p>
      ) : (
        <ol className="mt-5 space-y-4">
          {items.map((item, index) => {
            const width = max > 0 ? Math.max(item.value > 0 ? 4 : 0, Math.round((item.value / max) * 100)) : 0;
            return (
              <li key={`${item.label}-${index}`}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <p className="flex min-w-0 items-baseline gap-2">
                    <span className="w-4 shrink-0 text-[0.68rem] font-bold tabular-nums text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate font-semibold text-forest">{item.label}</span>
                  </p>
                  <span className="shrink-0 font-bold tabular-nums text-forest">
                    {formatValue(item.value)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-3 pl-6">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-cream-deep/70">
                    <div
                      className={`h-full rounded-full ${item.barClassName ?? barClassName} transition-[width] duration-500`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                  {item.caption ? (
                    <span className="w-32 shrink-0 truncate text-right text-[0.68rem] text-muted">
                      {item.caption}
                    </span>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
