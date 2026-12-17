"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  CreditCard,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShoppingBasket,
  Truck,
  XCircle,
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
type StatusFilter = "all" | OrderStatus;

type CustomerOrder = {
  id: string;
  orderNumber: string;
  storeName: string;
  orderDate: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: "stripe" | "cash_on_delivery" | "sslcommerz";
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  transactionId: string | null;
  paidAt: string | null;
  items: { name: string; quantity: number; unitPrice: number }[];
  delivery: { name: string; phone: string; address: string };
  canCancel: boolean;
};

type CustomerOrdersData = {
  orders: CustomerOrder[];
  pagination: { page: number; limit: number; totalCount: number; totalPages: number };
};

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "ready_for_delivery", label: "Ready for delivery" },
  { value: "out_for_delivery", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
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

const TRACKING_STEPS: { status: Exclude<OrderStatus, "cancelled">; label: string }[] = [
  { status: "pending", label: "Pending" },
  { status: "confirmed", label: "Confirmed" },
  { status: "processing", label: "Processing" },
  { status: "ready_for_delivery", label: "Ready" },
  { status: "out_for_delivery", label: "On the way" },
  { status: "delivered", label: "Delivered" },
];

async function fetchOrders(status: StatusFilter, page: number): Promise<CustomerOrdersData> {
  const query = new URLSearchParams({ status, page: String(page), limit: "10" });
  const response = await fetch(`/api/customer/orders?${query}`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: CustomerOrdersData;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Your orders couldn't be loaded.");
  }
  return payload.data;
}

function formatDateTime(value: string | null): string {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function paymentMethodLabel(method: CustomerOrder["paymentMethod"]): string {
  if (method === "stripe") return "Stripe card payment";
  if (method === "cash_on_delivery") return "Cash on delivery";
  return "Legacy online payment";
}

export function CustomerOrders() {
  const [data, setData] = useState<CustomerOrdersData | null>(null);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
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
        setError(cause instanceof Error ? cause.message : "Your orders couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [status, page, reloadKey]);

  function changeStatus(nextStatus: StatusFilter) {
    setLoading(true);
    setError(null);
    setPage(1);
    setStatus(nextStatus);
  }

  function changePage(nextPage: number) {
    setLoading(true);
    setError(null);
    setPage(nextPage);
  }

  async function cancelOrder(order: CustomerOrder) {
    if (cancellingId) return;
    if (
      !window.confirm(
        `Cancel order ${order.orderNumber}? Reserved stock will be returned to ${order.storeName}.`,
      )
    ) {
      return;
    }

    setCancellingId(order.id);
    try {
      const response = await fetch(`/api/customer/orders/${encodeURIComponent(order.id)}/cancel`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      const payload = (await response.json()) as { success?: boolean; message?: string };
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "The order couldn't be cancelled.");
      }
      toast.success(`${order.orderNumber} has been cancelled.`);
      reload();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "The order couldn't be cancelled. Try again.",
      );
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 rounded-[1.75rem] border border-line/80 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-fresh-soft text-forest">
            <PackageCheck className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
              My orders
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Track every store order and cancel eligible orders before they are dispatched.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 rounded-full border border-line bg-cream px-3.5 py-2 text-sm font-semibold text-forest">
            <span className="sr-only">Filter orders by status</span>
            <select
              value={status}
              onChange={(event) => changeStatus(event.target.value as StatusFilter)}
              className="max-w-44 cursor-pointer bg-transparent text-sm outline-none"
            >
              {STATUS_FILTERS.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={reload}
            aria-label="Refresh orders"
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-forest transition-colors hover:bg-fresh-soft"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
          </button>
        </div>
      </div>

      {loading && !data ? (
        <div aria-hidden className="animate-pulse space-y-4">
          {[0, 1, 2].map((card) => (
            <div key={card} className="h-56 rounded-[1.75rem] bg-cream-deep/60" />
          ))}
          <span className="sr-only" role="status">
            Loading your orders…
          </span>
        </div>
      ) : error && !data ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-[1.75rem] border border-coral/25 bg-coral-soft p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-hidden />
            <div>
              <p className="font-display font-bold text-[#7a2f1d]">We couldn&apos;t load your orders</p>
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
      ) : data && data.orders.length === 0 && !loading ? (
        <div className="flex flex-col items-center rounded-[1.75rem] border border-dashed border-forest/20 bg-white/75 px-6 py-14 text-center shadow-soft">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-fresh-soft text-forest">
            <ShoppingBasket className="h-7 w-7" aria-hidden />
          </span>
          <h3 className="mt-5 font-display text-xl font-extrabold tracking-[-0.02em] text-forest">
            {status === "all" ? "No orders yet" : `No ${STATUS_LABELS[status].toLowerCase()} orders`}
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            {status === "all"
              ? "When you place an order, it will appear here with live delivery and payment updates."
              : "Try a different status filter or view all of your orders."}
          </p>
          {status === "all" ? (
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream hover:bg-forest-deep"
            >
              Browse groceries
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => changeStatus("all")}
              className="mt-6 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-forest hover:bg-fresh-soft"
            >
              View all orders
            </button>
          )}
        </div>
      ) : data ? (
        <>
          {error ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-2xl border border-coral/25 bg-coral-soft p-4 text-sm text-[#7a2f1d] sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                {error}
              </span>
              <button
                type="button"
                onClick={reload}
                className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream hover:bg-forest-deep"
              >
                Try again
              </button>
            </div>
          ) : null}

          <div className={loading ? "space-y-4 opacity-60 transition-opacity" : "space-y-4"}>
            {data.orders.map((order) => {
              const currentStep = TRACKING_STEPS.findIndex((step) => step.status === order.status);
              const isCancelled = order.status === "cancelled";

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft"
                >
                  <div className="flex flex-col gap-3 border-b border-line/70 bg-cream/50 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="break-all font-display text-base font-extrabold tracking-[-0.02em] text-forest">
                          {order.orderNumber}
                        </h3>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.08em] ${STATUS_TONES[order.status]}`}
                        >
                          {STATUS_LABELS[order.status]}
                        </span>
                      </div>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                        <span className="font-semibold text-forest">{order.storeName}</span>
                        <span aria-hidden>•</span>
                        <span>{formatDateTime(order.orderDate)}</span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
                      <p className="font-display text-xl font-extrabold tracking-[-0.02em] text-forest">
                        {formatTaka(order.totalAmount)}
                      </p>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.08em] ${PAYMENT_TONES[order.paymentStatus]}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-5 p-5 sm:p-6">
                    {isCancelled ? (
                      <div className="flex items-start gap-2.5 rounded-2xl bg-coral-soft/70 px-4 py-3 text-sm text-[#7a2f1d]">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                        <p>
                          This order was cancelled. Any reserved stock has been returned to the
                          store.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
                            Order tracking
                          </p>
                          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
                            <Truck className="h-3.5 w-3.5 text-orange" aria-hidden />
                            {order.status === "delivered"
                              ? "Delivered to your address"
                              : order.status === "out_for_delivery"
                                ? "Your groceries are on the way"
                                : "Preparing your order"}
                          </p>
                        </div>
                        <ol className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                          {TRACKING_STEPS.map((step, index) => {
                            const reached = index <= currentStep;
                            const current = index === currentStep;
                            return (
                              <li key={step.status} className="min-w-0">
                                <div
                                  className={`h-1.5 rounded-full transition-colors ${
                                    reached ? "bg-fresh" : "bg-cream-deep"
                                  }`}
                                />
                                <p
                                  className={`mt-2 flex items-center gap-1 text-[0.68rem] font-semibold leading-tight ${
                                    current
                                      ? "text-forest"
                                      : reached
                                        ? "text-forest/75"
                                        : "text-muted"
                                  }`}
                                >
                                  {current ? (
                                    step.status === "delivered" ? (
                                      <CircleCheck className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden />
                                    ) : (
                                      <Clock3 className="h-3.5 w-3.5 shrink-0 text-orange" aria-hidden />
                                    )
                                  ) : null}
                                  {step.label}
                                </p>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    )}

                    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
                          Items
                        </p>
                        <ul className="mt-2 divide-y divide-line/60 rounded-2xl border border-line/70 bg-cream/30 px-4">
                          {order.items.map((item, index) => (
                            <li
                              key={`${order.id}-${item.name}-${index}`}
                              className="flex items-center justify-between gap-3 py-2.5 text-sm"
                            >
                              <span className="min-w-0">
                                <span className="block truncate font-semibold text-forest">
                                  {item.name}
                                </span>
                                <span className="text-xs text-muted">
                                  {item.quantity} × {formatTaka(item.unitPrice)}
                                </span>
                              </span>
                              <span className="shrink-0 font-bold text-forest">
                                {formatTaka(item.unitPrice * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <dl className="mt-3 space-y-1.5 text-xs text-muted">
                          <div className="flex justify-between gap-4">
                            <dt>Subtotal</dt>
                            <dd className="font-semibold text-forest">{formatTaka(order.subtotal)}</dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt>Delivery fee</dt>
                            <dd className="font-semibold text-forest">
                              {order.deliveryFee === 0 ? "Free" : formatTaka(order.deliveryFee)}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4 border-t border-line/70 pt-1.5 text-sm">
                            <dt className="font-display font-bold text-forest">Total</dt>
                            <dd className="font-display font-extrabold text-forest">
                              {formatTaka(order.totalAmount)}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="space-y-4">
                        <div className="rounded-2xl border border-line/70 bg-cream/30 p-4">
                          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted">
                            <CreditCard className="h-3.5 w-3.5 text-orange" aria-hidden />
                            Payment
                          </p>
                          <p className="mt-2 text-sm font-semibold text-forest">
                            {paymentMethodLabel(order.paymentMethod)}
                          </p>
                          <p className="mt-1 break-all text-xs text-muted">
                            Transaction:{" "}
                            <span className="font-semibold text-forest">
                              {order.transactionId || (order.paymentStatus === "paid" ? "Recorded" : "Not paid yet")}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {order.paidAt
                              ? `Paid on ${formatDateTime(order.paidAt)}`
                              : "Payment is collected on delivery or completed online."}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-line/70 bg-cream/30 p-4">
                          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted">
                            <MapPin className="h-3.5 w-3.5 text-orange" aria-hidden />
                            Delivery address
                          </p>
                          <p className="mt-2 text-sm font-semibold text-forest">
                            {order.delivery.name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">{order.delivery.phone}</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            {order.delivery.address}
                          </p>
                        </div>
                      </div>
                    </div>

                    {order.canCancel ? (
                      <div className="flex flex-col gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs leading-relaxed text-muted">
                          Changed your mind? You can cancel before the store starts delivery. Stock
                          is returned automatically.
                        </p>
                        <button
                          type="button"
                          onClick={() => cancelOrder(order)}
                          disabled={cancellingId === order.id}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-coral/30 bg-coral-soft px-5 py-2.5 text-sm font-semibold text-coral transition-colors hover:border-coral/50 hover:bg-coral/15 disabled:cursor-wait disabled:opacity-60"
                        >
                          <XCircle className="h-4 w-4" aria-hidden />
                          {cancellingId === order.id ? "Cancelling…" : "Cancel order"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 rounded-[1.5rem] border border-line/80 bg-white px-5 py-4 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-muted" aria-live="polite">
              {loading
                ? "Updating orders…"
                : data.pagination.totalCount > 0
                  ? `Showing ${(data.pagination.page - 1) * data.pagination.limit + 1}–${Math.min(
                      data.pagination.page * data.pagination.limit,
                      data.pagination.totalCount,
                    )} of ${data.pagination.totalCount} orders`
                  : "No orders to show"}
            </p>
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => changePage(page - 1)}
                className="inline-flex items-center gap-1 rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-forest transition-colors hover:bg-fresh-soft disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
                Previous
              </button>
              <span className="min-w-16 text-center text-xs font-semibold text-muted">
                {data.pagination.page} / {Math.max(data.pagination.totalPages, 1)}
              </span>
              <button
                type="button"
                disabled={loading || page >= data.pagination.totalPages}
                onClick={() => changePage(page + 1)}
                className="inline-flex items-center gap-1 rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-forest transition-colors hover:bg-fresh-soft disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
