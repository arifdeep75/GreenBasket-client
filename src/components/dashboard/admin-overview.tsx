"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Banknote,
  Boxes,
  CircleCheck,
  ClipboardList,
  Clock3,
  RefreshCw,
  ShieldCheck,
  ShoppingBasket,
  Store,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { formatMemberSince, getInitials } from "@/lib/auth";
import { formatTaka } from "@/lib/products";

type AdminStats = {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
};

type RecentUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  image: string | null;
  joinedAt: string | null;
};

type Overview = {
  stats: AdminStats;
  recentUsers: RecentUser[];
};

const roleLabel: Record<string, string> = {
  user: "Customer",
  manager: "Store manager",
  admin: "Administrator",
};

const roleTone: Record<string, string> = {
  user: "bg-fresh-soft text-forest",
  manager: "bg-orange-soft text-forest",
  admin: "bg-coral-soft text-forest",
};

async function fetchOverview(): Promise<Overview> {
  const response = await fetch("/api/admin/overview", {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      response.status === 401 || response.status === 403
        ? "Your session doesn't have access to this overview. Please sign in again."
        : "The server couldn't load the overview right now.",
    );
  }

  const payload = (await response.json()) as {
    success: boolean;
    data?: Overview;
  };

  if (!payload.success || !payload.data) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload.data;
}

export function AdminOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchOverview()
      .then((overview) => {
        if (cancelled) return;
        setData(overview);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Something went wrong while loading the overview.",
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

  if (loading) {
    return (
      <div aria-hidden className="animate-pulse">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-32 rounded-[1.6rem] bg-cream-deep/70" />
          ))}
        </div>
        <div className="mt-6 h-72 rounded-[1.75rem] bg-cream-deep/60" />
        <span className="sr-only" role="status">
          Loading account overview…
        </span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-4 rounded-[1.75rem] border border-coral/25 bg-coral-soft p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-hidden />
          <div>
            <p className="font-display text-base font-bold text-[#7a2f1d]">
              We couldn&apos;t load the overview
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#8a3b26]">
              {error ?? "Please try again."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={reload}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-forest-deep"
        >
          <RefreshCw className="h-4 w-4" aria-hidden />
          Try again
        </button>
      </div>
    );
  }

  const stats: { label: string; value: number | string; icon: LucideIcon; tone: string }[] = [
    {
      label: "Total customers",
      value: data.stats.totalCustomers,
      icon: UserRound,
      tone: "bg-fresh-soft text-forest",
    },
    {
      label: "Store managers",
      value: data.stats.totalStoreManagers,
      icon: Users,
      tone: "bg-orange-soft text-forest",
    },
    {
      label: "Total stores",
      value: data.stats.totalStores,
      icon: Store,
      tone: "bg-coral-soft text-forest",
    },
    {
      label: "Total products",
      value: data.stats.totalProducts,
      icon: Boxes,
      tone: "bg-fresh-soft text-forest",
    },
    {
      label: "Total orders",
      value: data.stats.totalOrders,
      icon: ClipboardList,
      tone: "bg-orange-soft text-forest",
    },
    {
      label: "Pending orders",
      value: data.stats.pendingOrders,
      icon: Clock3,
      tone: "bg-coral-soft text-forest",
    },
    {
      label: "Delivered orders",
      value: data.stats.deliveredOrders,
      icon: CircleCheck,
      tone: "bg-fresh-soft text-forest",
    },
    {
      label: "Paid revenue",
      value: formatTaka(data.stats.totalRevenue),
      icon: Banknote,
      tone: "bg-fresh-soft text-forest",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article
              key={stat.label}
              className="rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft"
            >
              <span
                className={`grid h-11 w-11 place-items-center rounded-2xl ${stat.tone}`}
              >
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] text-forest">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-muted">{stat.label}</p>
            </article>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
          <div className="flex items-center justify-between gap-4 border-b border-line/70 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
                Newest accounts
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                The six most recent sign-ups on GreenBasket
              </p>
            </div>
            <button
              type="button"
              onClick={reload}
              aria-label="Refresh overview"
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-forest transition-colors hover:border-forest/25 hover:bg-fresh-soft"
            >
              <RefreshCw className="h-4 w-4" aria-hidden />
            </button>
          </div>

          {data.recentUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-fresh-soft text-forest">
                <ShoppingBasket className="h-6 w-6" aria-hidden />
              </span>
              <p className="mt-4 font-display text-base font-bold text-forest">
                No accounts yet
              </p>
              <p className="mt-1 max-w-xs text-sm text-muted">
                Customers register here, and administrators issue manager accounts.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line/70">
              {data.recentUsers.map((member) => (
                <li
                  key={member.id}
                  className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:flex-nowrap sm:px-6"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-cream">
                    {getInitials(member.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-forest">
                      {member.name}
                    </p>
                    <p className="truncate text-xs text-muted">{member.email}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] ${
                      roleTone[member.role] ?? roleTone.user
                    }`}
                  >
                    {roleLabel[member.role] ?? "Customer"}
                  </span>
                  <span className="w-full shrink-0 text-xs text-muted sm:w-24 sm:text-right">
                    {formatMemberSince(member.joinedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="rounded-[1.75rem] bg-forest p-6 text-cream shadow-card">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange text-forest-deep">
            <ShieldCheck className="h-5 w-5" aria-hidden />
          </span>
          <h2 className="mt-5 font-display text-lg font-bold tracking-[-0.02em] text-cream">
            Role-based access is live
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-cream/75">
            Every account is scoped to its role. Customers shop, store managers
            run their storefront and             Administrators review platform activity.
          </p>
          <ul className="mt-5 space-y-3 text-sm text-cream/85">
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" aria-hidden />
              Dashboard totals aggregate live MongoDB account, catalogue, store, and order data
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" aria-hidden />
              Roles can never be self-assigned or changed from a profile
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" aria-hidden />
              Revenue includes only orders whose payment status is paid
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
