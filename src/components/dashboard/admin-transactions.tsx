"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  RefreshCw,
} from "lucide-react";
import { formatTaka } from "@/lib/products";

type PaymentStatus = "paid" | "unpaid" | "failed" | "cancelled";
type StatusFilter = "all" | PaymentStatus;

type AdminTransaction = {
  checkoutId: string;
  transactionId: string | null;
  orderNumbers: string[];
  customer: { name: string; email: string };
  amount: number;
  currency: string;
  paymentMethod: "stripe" | "cash_on_delivery" | "sslcommerz";
  paymentStatus: PaymentStatus;
  createdAt: string;
  paidAt: string | null;
};

type TransactionPage = {
  transactions: AdminTransaction[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
};

const statusTone: Record<PaymentStatus, string> = {
  paid: "bg-fresh-soft text-forest",
  unpaid: "bg-orange-soft text-forest",
  failed: "bg-coral-soft text-coral",
  cancelled: "bg-[#f3eeee] text-[#775f5f]",
};

async function fetchTransactions(
  status: StatusFilter,
  page: number,
): Promise<TransactionPage> {
  const query = new URLSearchParams({ status, page: String(page), limit: "20" });
  const response = await fetch(`/api/admin/transactions?${query}`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: TransactionPage;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Transactions couldn't be loaded.");
  }
  return payload.data;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

export function AdminTransactions() {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<TransactionPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchTransactions(status, page)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Transactions couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status, page, reloadKey]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  function changeStatus(value: StatusFilter) {
    setLoading(true);
    setError(null);
    setPage(1);
    setStatus(value);
  }

  function changePage(nextPage: number) {
    setLoading(true);
    setError(null);
    setPage(nextPage);
  }

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
      <div className="flex flex-col gap-4 border-b border-line/70 bg-orange-soft/40 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-orange text-forest-deep">
            <CreditCard className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
              Payment transactions
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Live payment records, linked orders, and customer details
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-sm font-semibold text-forest">
            <ArrowDownUp className="h-4 w-4 text-orange" aria-hidden />
            <span className="sr-only">Filter by payment status</span>
            <select
              value={status}
              onChange={(event) => changeStatus(event.target.value as StatusFilter)}
              className="max-w-40 cursor-pointer bg-transparent text-sm outline-none"
            >
              <option value="all">All statuses</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          <button
            type="button"
            onClick={refresh}
            aria-label="Refresh transactions"
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-forest transition-colors hover:border-forest/25 hover:bg-fresh-soft"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
          </button>
        </div>
      </div>

      {error ? (
        <div role="alert" className="m-5 flex flex-col items-start gap-3 rounded-2xl border border-coral/25 bg-coral-soft p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm text-[#7a2f1d]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {error}
          </p>
          <button type="button" onClick={refresh} className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream hover:bg-forest-deep">
            Try again
          </button>
        </div>
      ) : null}

      {loading && !data ? (
        <div aria-hidden className="animate-pulse space-y-3 p-5 sm:p-6">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="h-16 rounded-xl bg-cream-deep/60" />
          ))}
          <span className="sr-only" role="status">Loading transactions…</span>
        </div>
      ) : data?.transactions.length ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-cream/70 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3.5 sm:px-6">Transaction</th>
                  <th scope="col" className="px-4 py-3.5">Order number</th>
                  <th scope="col" className="px-4 py-3.5">Customer</th>
                  <th scope="col" className="px-4 py-3.5">Amount</th>
                  <th scope="col" className="px-4 py-3.5">Payment</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5 sm:px-6">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {data.transactions.map((transaction) => (
                  <tr key={transaction.checkoutId} className="align-top transition-colors hover:bg-cream/40">
                    <td className="max-w-48 px-5 py-4 sm:px-6">
                      <p className="break-all text-xs font-bold text-forest">
                        {transaction.transactionId || "Cash on delivery"}
                      </p>
                      <p className="mt-1 break-all text-[0.62rem] text-muted">
                        Checkout {transaction.checkoutId}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      {transaction.orderNumbers.length ? (
                        <div className="flex max-w-40 flex-wrap gap-1">
                          {transaction.orderNumbers.map((orderNumber) => (
                            <span key={orderNumber} className="rounded-lg bg-fresh-soft px-2 py-1 text-[0.68rem] font-bold text-forest">
                              {orderNumber}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-muted">No linked orders</span>
                      )}
                    </td>
                    <td className="max-w-48 px-4 py-4">
                      <p className="truncate text-sm font-semibold text-forest">{transaction.customer.name}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">{transaction.customer.email || "Email unavailable"}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm font-bold text-forest">
                      {formatTaka(transaction.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold text-muted">
                      {transaction.paymentMethod === "stripe"
                        ? "Stripe"
                        : transaction.paymentMethod === "cash_on_delivery"
                          ? "Cash on delivery"
                          : "Legacy online payment"}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.08em] ${statusTone[transaction.paymentStatus]}`}>
                        {transaction.paymentStatus}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-muted sm:px-6">
                      {formatDate(transaction.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 border-t border-line/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-muted" aria-live="polite">
              {loading ? "Updating transactions…" : null}
              {!loading && data.pagination.totalCount > 0
                ? `Showing ${(page - 1) * data.pagination.limit + 1}–${Math.min(
                    page * data.pagination.limit,
                    data.pagination.totalCount,
                  )} of ${data.pagination.totalCount} transactions`
                : null}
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
                {page} / {Math.max(data.pagination.totalPages, 1)}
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
      ) : !loading && !error ? (
        <div className="px-6 py-14 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-fresh-soft text-forest">
            <CreditCard className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-4 font-display font-bold text-forest">No transactions found</p>
          <p className="mt-1 text-sm text-muted">
            {status === "all" ? "Transactions will appear after a customer checks out." : `There are no ${status} payments to show.`}
          </p>
        </div>
      ) : null}
    </section>
  );
}
