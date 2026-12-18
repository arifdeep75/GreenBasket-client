"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Plus, RefreshCw, TicketPercent, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatTaka } from "@/lib/products";

type Coupon = {
  _id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minSubtotal: number;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
};

function formatExpiry(value: string | null): string {
  if (!value) return "No expiry";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No expiry";
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [code, setCode] = useState("");
  const [type, setType] = useState<"percentage" | "fixed">("percentage");
  const [value, setValue] = useState("10");
  const [minSubtotal, setMinSubtotal] = useState("0");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/bonus/coupons", { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        const payload = (await response.json()) as {
          success?: boolean;
          message?: string;
          data?: Coupon[];
        };
        if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
          throw new Error(payload.message || "Coupons couldn't be loaded.");
        }
        return payload.data;
      })
      .then((list) => {
        if (cancelled) return;
        setCoupons(list);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Coupons couldn't be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function createCoupon(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    let isoExpiry: string | null = null;
    if (expiresAt.trim()) {
      const parsedDate = new Date(expiresAt);
      if (Number.isNaN(parsedDate.getTime())) {
        toast.error("Choose a valid expiration date and time.");
        return;
      }
      isoExpiry = parsedDate.toISOString();
    }

    const parsedLimit = usageLimit.trim() ? Number(usageLimit) : null;
    if (parsedLimit !== null && (!Number.isInteger(parsedLimit) || parsedLimit < 1)) {
      toast.error("Usage limit must be a whole number of at least 1.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/bonus/coupons", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          type,
          value: Number(value),
          minSubtotal: Number(minSubtotal) || 0,
          usageLimit: parsedLimit,
          expiresAt: isoExpiry,
          isActive: true,
        }),
      });
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Coupon couldn't be created.");
      }

      toast.success("Coupon created.");
      setCode("");
      setValue("10");
      setMinSubtotal("0");
      setUsageLimit("");
      setExpiresAt("");
      reload();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Coupon couldn't be created.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(coupon: Coupon) {
    if (busyId) return;
    setBusyId(coupon._id);
    try {
      const response = await fetch(`/api/bonus/coupons/${encodeURIComponent(coupon._id)}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Coupon status couldn't be updated.");
      }
      toast.success(`${coupon.code} is now ${coupon.isActive ? "inactive" : "active"}.`);
      reload();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Coupon status couldn't be updated.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteCoupon(coupon: Coupon) {
    if (busyId) return;
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return;

    setBusyId(coupon._id);
    try {
      const response = await fetch(`/api/bonus/coupons/${encodeURIComponent(coupon._id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Coupon couldn't be deleted.");
      }
      toast.success(`${coupon.code} deleted.`);
      reload();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Coupon couldn't be deleted.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-orange-soft text-forest">
              <TicketPercent className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
                Create discount coupon
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Configure code, discount amount, minimum subtotal, usage limit, and expiry.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={reload}
            aria-label="Refresh coupons"
            disabled={loading}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-cream text-forest hover:bg-fresh-soft disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
          </button>
        </div>

        <form onSubmit={createCoupon} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold text-forest">
            Coupon code
            <input
              required
              minLength={3}
              maxLength={30}
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              placeholder="e.g. FRESH20"
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm font-normal uppercase outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
            />
          </label>

          <label className="text-sm font-semibold text-forest">
            Discount type
            <select
              value={type}
              onChange={(event) => setType(event.target.value as "percentage" | "fixed")}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed amount (৳)</option>
            </select>
          </label>

          <label className="text-sm font-semibold text-forest">
            {type === "percentage" ? "Discount (%)" : "Discount (৳)"}
            <input
              required
              type="number"
              min="0.01"
              max={type === "percentage" ? "90" : "100000"}
              step="0.01"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
            />
          </label>

          <label className="text-sm font-semibold text-forest">
            Minimum subtotal (৳)
            <input
              type="number"
              min="0"
              step="1"
              value={minSubtotal}
              onChange={(event) => setMinSubtotal(event.target.value)}
              placeholder="0"
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
            />
          </label>

          <label className="text-sm font-semibold text-forest">
            Usage limit (optional)
            <input
              type="number"
              min="1"
              step="1"
              value={usageLimit}
              onChange={(event) => setUsageLimit(event.target.value)}
              placeholder="Unlimited"
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
            />
          </label>

          <label className="text-sm font-semibold text-forest">
            Expires at (optional)
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-cream/50 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40"
            />
          </label>

          <div className="sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-soft transition-colors hover:bg-forest-deep disabled:cursor-wait disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden />
              {submitting ? "Creating…" : "Create coupon"}
            </button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
        <div className="border-b border-line/70 px-5 py-4 sm:px-6">
          <h3 className="font-display text-lg font-bold text-forest">All coupons</h3>
          <p className="mt-0.5 text-xs text-muted">
            {loading ? "Loading coupons…" : `${coupons.length} coupon${coupons.length === 1 ? "" : "s"}`}
          </p>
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
        ) : loading && coupons.length === 0 ? (
          <div aria-hidden className="animate-pulse space-y-3 p-5">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-16 rounded-2xl bg-cream-deep/60" />
            ))}
          </div>
        ) : coupons.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-orange-soft text-forest">
              <TicketPercent className="h-6 w-6" aria-hidden />
            </span>
            <p className="mt-4 font-display font-bold text-forest">No coupons yet</p>
            <p className="mt-1 text-sm text-muted">Create your first discount coupon above.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line/70">
            {coupons.map((coupon) => {
              const expired = Boolean(coupon.expiresAt && new Date(coupon.expiresAt) <= new Date());
              return (
                <li
                  key={coupon._id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-extrabold text-forest">
                        {coupon.code}
                      </span>
                      <span className="rounded-full bg-orange-soft px-2.5 py-0.5 text-xs font-bold text-forest">
                        {coupon.type === "percentage" ? `${coupon.value}% off` : `${formatTaka(coupon.value)} off`}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.08em] ${
                          coupon.isActive && !expired
                            ? "bg-fresh-soft text-forest"
                            : "bg-coral-soft text-coral"
                        }`}
                      >
                        {expired ? "Expired" : coupon.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                      <span>Min subtotal: {formatTaka(coupon.minSubtotal)}</span>
                      <span>
                        Used: {coupon.usedCount}
                        {coupon.usageLimit !== null ? ` / ${coupon.usageLimit}` : " (unlimited)"}
                      </span>
                      <span>Expires: {formatExpiry(coupon.expiresAt)}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleActive(coupon)}
                      disabled={busyId !== null}
                      className={`h-9 rounded-full px-3.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                        coupon.isActive
                          ? "border border-coral/25 bg-white text-coral hover:bg-coral-soft"
                          : "bg-forest text-cream hover:bg-forest-deep"
                      }`}
                    >
                      {busyId === coupon._id
                        ? "Updating…"
                        : coupon.isActive
                          ? "Deactivate"
                          : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteCoupon(coupon)}
                      disabled={busyId !== null}
                      aria-label={`Delete coupon ${coupon.code}`}
                      className="grid h-9 w-9 place-items-center rounded-full border border-coral/25 text-coral transition-colors hover:bg-coral-soft disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
