"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldOff,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { getInitials } from "@/lib/auth";

type Customer = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string | null;
};

type CustomerPage = {
  customers: Customer[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
};

type StatusFilter = "all" | "active" | "inactive";

async function fetchCustomers(
  search: string,
  status: StatusFilter,
  page: number,
): Promise<CustomerPage> {
  const query = new URLSearchParams({
    search,
    status,
    page: String(page),
    limit: "20",
  });
  const response = await fetch(`/api/admin/customers?${query}`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: CustomerPage;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Customer accounts couldn't be loaded.");
  }
  return payload.data;
}

function formatJoinDate(value: string | null): string {
  if (!value) return "Join date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Join date unavailable";
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function AdminCustomers() {
  const [data, setData] = useState<CustomerPage | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchCustomers(search, status, page)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Customer accounts couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search, status, page, reloadKey]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setPage(1);
    setSearch(searchInput.trim());
  }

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

  async function toggleCustomer(customer: Customer) {
    if (updatingId) return;
    const isActive = !customer.isActive;
    setUpdatingId(customer.id);
    try {
      const response = await fetch(
        `/api/admin/customers/${encodeURIComponent(customer.id)}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ isActive }),
        },
      );
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "The customer status couldn't be updated.");
      }
      toast.success(
        `${customer.name}'s account is ${isActive ? "active" : "deactivated"}.`,
      );
      reload();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "The customer status couldn't be updated.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
      <div className="border-b border-line/70 bg-orange-soft/40 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-orange text-forest-deep">
              <Users className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
                Customer accounts
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Search customers and control access to protected account features.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={reload}
            aria-label="Refresh customer accounts"
            disabled={loading}
            className="grid h-10 w-10 shrink-0 place-items-center self-end rounded-full border border-line bg-white text-forest hover:bg-fresh-soft disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
          </button>
        </div>

        <form onSubmit={applySearch} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="admin-customer-search" className="sr-only">
            Search customers by name or email
          </label>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-white px-3">
            <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
            <input
              id="admin-customer-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name or email"
              maxLength={100}
              className="h-11 min-w-0 flex-1 bg-transparent text-sm text-forest outline-none placeholder:text-muted/70"
            />
          </div>
          <div className="flex gap-2">
            <label htmlFor="admin-customer-status" className="sr-only">
              Filter customers by status
            </label>
            <select
              id="admin-customer-status"
              value={status}
              onChange={(event) => changeStatus(event.target.value as StatusFilter)}
              className="h-11 flex-1 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-forest outline-none sm:flex-none"
            >
              <option value="all">All accounts</option>
              <option value="active">Active</option>
              <option value="inactive">Deactivated</option>
            </select>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-cream hover:bg-forest-deep"
            >
              <Search className="h-4 w-4" aria-hidden />
              Search
            </button>
          </div>
        </form>
      </div>

      {error ? (
        <div role="alert" className="m-5 flex flex-col items-start gap-3 rounded-2xl border border-coral/25 bg-coral-soft p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm text-[#7a2f1d]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {error}
          </p>
          <button type="button" onClick={reload} className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream">
            Try again
          </button>
        </div>
      ) : null}

      {loading && !data ? (
        <div aria-hidden className="animate-pulse space-y-3 p-5">
          {[0, 1, 2, 3].map((row) => <div key={row} className="h-16 rounded-xl bg-cream-deep/60" />)}
          <span className="sr-only" role="status">Loading customer accounts…</span>
        </div>
      ) : data?.customers.length ? (
        <>
          <ul className="divide-y divide-line/70">
            {data.customers.map((customer) => (
              <li key={customer.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-cream">
                  {getInitials(customer.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-forest">{customer.name}</p>
                  <p className="truncate text-xs text-muted">{customer.email || "Email unavailable"}</p>
                  <p className="mt-1 text-[0.68rem] text-muted">
                    Joined {formatJoinDate(customer.createdAt)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${customer.isActive ? "bg-fresh-soft text-forest" : "bg-coral-soft text-coral"}`}>
                    {customer.isActive ? (
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                    ) : (
                      <ShieldOff className="h-3.5 w-3.5" aria-hidden />
                    )}
                    {customer.isActive ? "Active" : "Deactivated"}
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleCustomer(customer)}
                    disabled={updatingId !== null}
                    className={`inline-flex h-10 min-w-24 items-center justify-center rounded-full px-4 text-xs font-semibold disabled:cursor-wait disabled:opacity-60 ${customer.isActive ? "border border-coral/25 bg-white text-coral hover:bg-coral-soft" : "bg-forest text-cream hover:bg-forest-deep"}`}
                  >
                    {updatingId === customer.id
                      ? "Updating…"
                      : customer.isActive
                        ? "Deactivate"
                        : "Activate"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 border-t border-line/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-muted" aria-live="polite">
              {loading ? "Updating customer list…" : null}
              {!loading
                ? `Showing ${(page - 1) * data.pagination.limit + 1}–${Math.min(
                    page * data.pagination.limit,
                    data.pagination.totalCount,
                  )} of ${data.pagination.totalCount} customers`
                : null}
            </p>
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => changePage(page - 1)}
                className="inline-flex items-center gap-1 rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-forest hover:bg-fresh-soft disabled:cursor-not-allowed disabled:opacity-45"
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
                className="inline-flex items-center gap-1 rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-forest hover:bg-fresh-soft disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </>
      ) : !loading && !error ? (
        <div className="px-6 py-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-fresh-soft text-forest">
            <Users className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-4 font-display font-bold text-forest">No customers found</p>
          <p className="mt-1 text-sm text-muted">
            {search || status !== "all"
              ? "Try a different search or account status."
              : "Customer registrations will appear here."}
          </p>
        </div>
      ) : null}
    </section>
  );
}
