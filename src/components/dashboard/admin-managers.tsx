"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw, ShieldCheck, ShieldOff, Store } from "lucide-react";
import { toast } from "sonner";
import { ManagerProvisioner } from "./manager-provisioner";

type ManagerAccount = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  store: { name: string; address: string } | null;
  createdAt: string | null;
};

async function fetchManagers(): Promise<ManagerAccount[]> {
  const response = await fetch("/api/admin/managers", {
    credentials: "include",
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: ManagerAccount[];
  };

  if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
    throw new Error(payload.message || "Store managers couldn't be loaded.");
  }
  return payload.data;
}

function formatJoinDate(value: string | null): string {
  if (!value) return "Join date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Join date unavailable";
  return `Added ${new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)}`;
}

export function AdminManagers() {
  const [managers, setManagers] = useState<ManagerAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchManagers()
      .then((result) => {
        if (cancelled) return;
        setManagers(result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof Error ? cause.message : "Store managers couldn't be loaded.",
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

  async function setManagerActive(manager: ManagerAccount) {
    if (updatingId) return;
    const isActive = !manager.isActive;
    setUpdatingId(manager.id);

    try {
      const response = await fetch(
        `/api/admin/managers/${encodeURIComponent(manager.id)}/status`,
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
        data?: { id: string; isActive: boolean };
      };

      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.message || "The manager status couldn't be updated.");
      }

      setManagers((current) =>
        current.map((item) =>
          item.id === payload.data?.id
            ? { ...item, isActive: payload.data.isActive }
            : item,
        ),
      );
      toast.success(
        `${manager.name}'s account is ${payload.data.isActive ? "active" : "deactivated"}.`,
      );
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "The manager status couldn't be updated.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <ManagerProvisioner onCreated={reload} />

      <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
        <div className="flex items-center justify-between gap-4 border-b border-line/70 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
              Store managers
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Review assigned stores and control manager account access.
            </p>
          </div>
          <button
            type="button"
            onClick={reload}
            aria-label="Refresh store managers"
            disabled={loading}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-cream text-forest transition-colors hover:bg-fresh-soft disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            className="m-5 flex flex-col items-start gap-3 rounded-2xl border border-coral/25 bg-coral-soft p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="flex items-start gap-2 text-sm text-[#7a2f1d]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {error}
            </p>
            <button
              type="button"
              onClick={reload}
              className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream hover:bg-forest-deep"
            >
              Try again
            </button>
          </div>
        ) : loading && managers.length === 0 ? (
          <div aria-hidden className="animate-pulse space-y-3 p-5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="h-20 rounded-2xl bg-cream-deep/60" />
            ))}
            <span className="sr-only" role="status">
              Loading store managers…
            </span>
          </div>
        ) : managers.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-fresh-soft text-forest">
              <Store className="h-6 w-6" aria-hidden />
            </span>
            <p className="mt-4 font-display font-bold text-forest">
              No store managers yet
            </p>
            <p className="mt-1 text-sm text-muted">
              Manager accounts you create will appear here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line/70">
            {managers.map((manager) => (
              <li
                key={manager.id}
                className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-forest">{manager.name}</p>
                  <p className="truncate text-xs text-muted">{manager.email}</p>
                  <p className="mt-1 text-xs text-muted">{formatJoinDate(manager.createdAt)}</p>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
                    <Store className="h-3.5 w-3.5 text-orange" aria-hidden />
                    {manager.store?.name ?? "No store assigned"}
                  </p>
                  {manager.store?.address ? (
                    <p className="mt-1 truncate text-xs text-muted">{manager.store.address}</p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                      manager.isActive
                        ? "bg-fresh-soft text-forest"
                        : "bg-coral-soft text-coral"
                    }`}
                  >
                    {manager.isActive ? (
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                    ) : (
                      <ShieldOff className="h-3.5 w-3.5" aria-hidden />
                    )}
                    {manager.isActive ? "Active" : "Deactivated"}
                  </span>
                  <button
                    type="button"
                    onClick={() => void setManagerActive(manager)}
                    disabled={updatingId !== null}
                    className={`inline-flex h-10 items-center justify-center rounded-full px-4 text-xs font-semibold transition-colors disabled:cursor-wait disabled:opacity-60 ${
                      manager.isActive
                        ? "border border-coral/25 bg-white text-coral hover:bg-coral-soft"
                        : "bg-forest text-cream hover:bg-forest-deep"
                    }`}
                  >
                    {updatingId === manager.id
                      ? "Updating…"
                      : manager.isActive
                        ? "Deactivate"
                        : "Activate"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
