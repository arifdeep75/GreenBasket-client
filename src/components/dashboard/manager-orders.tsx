"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ClipboardList,
  RefreshCw,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { formatTaka } from "@/lib/products";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";
type PaymentStatus = "paid" | "unpaid" | "failed" | "cancelled";
type ManagerOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  orderDate: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  items: { name: string; quantity: number }[];
  availableStatuses: OrderStatus[];
};
type ManagerOrdersData = {
  orders: ManagerOrder[];
  pagination: { page: number; totalPages: number; totalCount: number };
};
type StatusFilter = "all" | OrderStatus;

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
  "cancelled",
];
const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for delivery",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
const STATUS_TONES: Record<OrderStatus, string> = {
  pending: "bg-orange-soft text-forest",
  confirmed: "bg-fresh-soft text-forest",
  processing: "bg-orange-soft text-forest",
  ready_for_delivery: "bg-fresh-soft text-forest",
  out_for_delivery: "bg-orange-soft text-forest",
  delivered: "bg-fresh-soft text-forest",
  cancelled: "bg-coral-soft text-coral",
};
const PAYMENT_TONES: Record<PaymentStatus, string> = {
  paid: "bg-fresh-soft text-forest",
  unpaid: "bg-orange-soft text-forest",
  failed: "bg-coral-soft text-coral",
  cancelled: "bg-coral-soft text-coral",
};

async function fetchOrders(status: StatusFilter, page: number): Promise<ManagerOrdersData> {
  const query = new URLSearchParams({ status, page: String(page), limit: "20" });
  const response = await fetch(`/api/manager/orders?${query}`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: ManagerOrdersData;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Your store orders couldn't be loaded.");
  }
  return payload.data;
}

function formatOrderDate(date: string): string {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export function ManagerOrders() {
  const [data, setData] = useState<ManagerOrdersData | null>(null);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchOrders(status, page)
      .then((orders) => {
        if (cancelled) return;
        setData(orders);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Your store orders couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [status, page, reloadKey]);

  async function updateOrderStatus(order: ManagerOrder, nextStatus: OrderStatus) {
    if (updatingId) return;
    if (
      nextStatus === "cancelled" &&
      !window.confirm(`Cancel order ${order.orderNumber}? Its reserved stock will be restored.`)
    ) {
      return;
    }

    setUpdatingId(order.id);
    try {
      const response = await fetch(`/api/manager/orders/${encodeURIComponent(order.id)}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const payload = (await response.json()) as { success?: boolean; message?: string };
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "The order status couldn't be updated.");
      }

      toast.success(`${order.orderNumber} is now ${STATUS_LABELS[nextStatus].toLowerCase()}.`);
      reload();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "The order status couldn't be updated. Try again.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-fresh-soft px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-forest">
            <ClipboardList className="h-3.5 w-3.5" aria-hidden />
            Manage orders
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-forest">
            Incoming store orders
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="manager-order-status-filter">Filter orders by status</label>
          <select
            id="manager-order-status-filter"
            value={status}
            onChange={(event) => {
              setLoading(true);
              setStatus(event.target.value as StatusFilter);
              setPage(1);
            }}
            className="h-10 rounded-full border border-line bg-white px-4 text-sm font-semibold text-forest outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
          >
            <option value="all">All statuses</option>
            {ORDER_STATUSES.map((orderStatus) => (
              <option key={orderStatus} value={orderStatus}>{STATUS_LABELS[orderStatus]}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={reload}
            aria-label="Refresh store orders"
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-forest hover:bg-fresh-soft"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
        {loading && !data ? (
          <div aria-hidden className="animate-pulse space-y-3 p-5">
            {[0, 1, 2].map((item) => <div key={item} className="h-36 rounded-2xl bg-cream-deep/60" />)}
            <span className="sr-only" role="status">Loading your store orders…</span>
          </div>
        ) : error ? (
          <div role="alert" className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 text-sm text-coral">
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
              {error}
            </div>
            <button type="button" onClick={reload} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-cream">
              Try again
            </button>
          </div>
        ) : !data || data.orders.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-fresh-soft text-forest">
              <Truck className="h-6 w-6" aria-hidden />
            </span>
            <p className="mt-4 font-display font-bold text-forest">No matching orders yet</p>
            <p className="mt-1 text-sm text-muted">
              {status === "all" ? "New orders for your store will appear here." : `There are no ${STATUS_LABELS[status].toLowerCase()} orders.`}
            </p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-line/70">
              {data.orders.map((order) => (
                <li key={order.id} className="space-y-4 px-5 py-5 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display font-bold text-forest">{order.orderNumber}</p>
                      <p className="mt-1 text-sm font-semibold text-forest">{order.customerName}</p>
                      <p className="mt-0.5 text-xs text-muted">{formatOrderDate(order.orderDate)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-lg font-extrabold text-forest">{formatTaka(order.totalAmount)}</p>
                      <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.08em] ${PAYMENT_TONES[order.paymentStatus]}`}>
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-3">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${STATUS_TONES[order.status]}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                      <span className="min-w-0 text-xs text-muted">
                        {order.items.map((item) => `${item.name} × ${item.quantity}`).join(" · ")}
                      </span>
                    </div>
                    <label className="sr-only" htmlFor={`order-action-${order.id}`}>
                      Update status for {order.orderNumber}
                    </label>
                    <select
                      id={`order-action-${order.id}`}
                      value=""
                      disabled={updatingId === order.id || order.availableStatuses.length === 0}
                      onChange={(event) => {
                        const nextStatus = order.availableStatuses.find(
                          (candidate) => candidate === event.target.value,
                        );
                        if (nextStatus) void updateOrderStatus(order, nextStatus);
                      }}
                      className="h-10 max-w-full rounded-full border border-line bg-white px-3 text-sm font-semibold text-forest outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="">
                        {updatingId === order.id
                          ? "Updating…"
                          : order.availableStatuses.length
                            ? "Update status"
                            : "No further actions"}
                      </option>
                      {order.availableStatuses.map((nextStatus) => (
                        <option key={nextStatus} value={nextStatus}>
                          {STATUS_LABELS[nextStatus]}
                        </option>
                      ))}
                    </select>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 px-5 py-4 sm:px-6">
              <p className="text-xs text-muted">
                {data.pagination.totalCount} order{data.pagination.totalCount === 1 ? "" : "s"} · Page {data.pagination.page} of {Math.max(data.pagination.totalPages, 1)}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => Math.max(1, current - 1));
                  }}
                  className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest hover:bg-fresh-soft disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= data.pagination.totalPages || loading}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => current + 1);
                  }}
                  className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest hover:bg-fresh-soft disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
