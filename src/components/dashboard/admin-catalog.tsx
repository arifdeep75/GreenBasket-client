"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Boxes,
  Check,
  Pencil,
  Plus,
  RefreshCw,
  Store,
  Tags,
} from "lucide-react";
import { toast } from "sonner";

type StoreItem = {
  id: string;
  name: string;
  address: string;
  isActive: boolean;
  manager: { id: string; name: string; email: string } | null;
  productCount: number;
  orderCount: number;
  createdAt: string | null;
};

type CategoryItem = {
  id: string;
  name: string;
  isActive: boolean;
  productCount: number;
};

type ApiPayload<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

async function requestData<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: "include",
    cache: "no-store",
    ...init,
  });
  const payload = (await response.json()) as ApiPayload<T>;
  if (!response.ok || !payload.success || payload.data === undefined) {
    throw new Error(payload.message || "The request couldn't be completed.");
  }
  return payload.data;
}

function inputClassName() {
  return "min-w-0 rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-forest outline-none transition focus:border-forest/50 focus:ring-2 focus:ring-fresh/30";
}

export function AdminCatalog() {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [storeDrafts, setStoreDrafts] = useState<
    Record<string, { name: string; address: string }>
  >({});
  const [categoryDrafts, setCategoryDrafts] = useState<Record<string, string>>({});
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      requestData<StoreItem[]>("/api/admin/stores"),
      requestData<CategoryItem[]>("/api/admin/categories"),
    ])
      .then(([nextStores, nextCategories]) => {
        if (cancelled) return;
        setStores(nextStores);
        setCategories(nextCategories);
        setStoreDrafts(
          Object.fromEntries(
            nextStores.map((store) => [store.id, { name: store.name, address: store.address }]),
          ),
        );
        setCategoryDrafts(
          Object.fromEntries(nextCategories.map((category) => [category.id, category.name])),
        );
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Store and category data couldn't be loaded.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  async function saveStore(store: StoreItem) {
    const draft = storeDrafts[store.id];
    if (!draft || busyId) return;
    setBusyId(store.id);
    try {
      await requestData(`/api/admin/stores/${encodeURIComponent(store.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...draft, isActive: store.isActive }),
      });
      toast.success(`${draft.name} store details updated.`);
      refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "The store couldn't be updated.");
    } finally {
      setBusyId(null);
    }
  }

  async function toggleStore(store: StoreItem) {
    const draft = storeDrafts[store.id];
    if (!draft || busyId || draft.name !== store.name || draft.address !== store.address) return;
    setBusyId(store.id);
    try {
      await requestData(`/api/admin/stores/${encodeURIComponent(store.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...draft, isActive: !store.isActive }),
      });
      toast.success(`${store.name} is now ${store.isActive ? "inactive" : "active"}.`);
      refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "The store status couldn't be changed.");
    } finally {
      setBusyId(null);
    }
  }

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyId) return;
    setBusyId("new-category");
    try {
      const created = await requestData<CategoryItem>("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: newCategory }),
      });
      setCategories((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
      setCategoryDrafts((current) => ({ ...current, [created.id]: created.name }));
      setNewCategory("");
      toast.success(`${created.name} category added.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "The category couldn't be added.");
    } finally {
      setBusyId(null);
    }
  }

  async function saveCategory(category: CategoryItem, isActive = category.isActive) {
    const name = categoryDrafts[category.id]?.trim();
    if (!name || busyId) return;
    setBusyId(category.id);
    try {
      await requestData(`/api/admin/categories/${encodeURIComponent(category.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, isActive }),
      });
      toast.success(`Category ${isActive ? "updated" : "deactivated"}.`);
      refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "The category couldn't be updated.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {error ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-coral/25 bg-coral-soft p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-start gap-2 text-sm text-[#7a2f1d]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {error}
          </p>
          <button type="button" onClick={refresh} className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream">
            Try again
          </button>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
        <div className="flex flex-col gap-3 border-b border-line/70 bg-fresh-soft/45 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-fresh text-forest">
              <Store className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-forest">Store management</h2>
              <p className="mt-0.5 text-xs text-muted">Update store details and control public availability.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            aria-label="Refresh stores and categories"
            disabled={loading}
            className="grid h-10 w-10 place-items-center self-end rounded-full border border-line bg-white text-forest transition-colors hover:bg-fresh-soft disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
          </button>
        </div>

        {loading && stores.length === 0 ? (
          <div aria-hidden className="animate-pulse space-y-3 p-5">
            {[0, 1, 2].map((row) => <div key={row} className="h-24 rounded-2xl bg-cream-deep/60" />)}
            <span className="sr-only" role="status">Loading stores…</span>
          </div>
        ) : stores.length ? (
          <ul className="divide-y divide-line/70">
            {stores.map((store) => {
              const draft = storeDrafts[store.id] ?? { name: store.name, address: store.address };
              const hasChanges = draft.name !== store.name || draft.address !== store.address;
              return (
                <li key={store.id} className="space-y-3 px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-forest">{store.manager?.name ?? "No manager assigned"}</p>
                      <p className="truncate text-xs text-muted">{store.manager?.email ?? "Store manager account unavailable"}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-[0.68rem] font-bold ${store.isActive ? "bg-fresh-soft text-forest" : "bg-coral-soft text-coral"}`}>
                      {store.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto_auto]">
                    <label className="sr-only" htmlFor={`store-name-${store.id}`}>Store name</label>
                    <input
                      id={`store-name-${store.id}`}
                      className={inputClassName()}
                      value={draft.name}
                      maxLength={100}
                      onChange={(event) => setStoreDrafts((current) => ({
                        ...current,
                        [store.id]: { ...draft, name: event.target.value },
                      }))}
                    />
                    <label className="sr-only" htmlFor={`store-address-${store.id}`}>Store address</label>
                    <input
                      id={`store-address-${store.id}`}
                      className={inputClassName()}
                      value={draft.address}
                      maxLength={200}
                      onChange={(event) => setStoreDrafts((current) => ({
                        ...current,
                        [store.id]: { ...draft, address: event.target.value },
                      }))}
                    />
                    <button
                      type="button"
                      onClick={() => void saveStore(store)}
                      disabled={!hasChanges || busyId !== null}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-xs font-semibold text-cream hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden />
                      {busyId === store.id ? "Saving…" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleStore(store)}
                      disabled={hasChanges || busyId !== null}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${store.isActive ? "border-coral/30 text-coral hover:bg-coral-soft" : "border-fresh/60 text-forest hover:bg-fresh-soft"}`}
                    >
                      {store.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                  <p className="text-xs text-muted">
                    {store.productCount} products · {store.orderCount} orders
                  </p>
                </li>
              );
            })}
          </ul>
        ) : !error ? (
          <p className="px-6 py-10 text-center text-sm text-muted">No stores have been registered yet.</p>
        ) : null}
      </section>

      <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
        <div className="border-b border-line/70 bg-orange-soft/40 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange text-forest-deep">
              <Tags className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-forest">Product categories</h2>
              <p className="mt-0.5 text-xs text-muted">Add, rename, and deactivate categories used in the live catalogue.</p>
            </div>
          </div>
          <form onSubmit={(event) => void addCategory(event)} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="new-category">New category name</label>
            <input
              id="new-category"
              className={`${inputClassName()} flex-1`}
              value={newCategory}
              onChange={(event) => setNewCategory(event.target.value)}
              placeholder="Add a category"
              minLength={2}
              maxLength={80}
              required
            />
            <button
              type="submit"
              disabled={busyId !== null}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-forest-deep disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden />
              {busyId === "new-category" ? "Adding…" : "Add category"}
            </button>
          </form>
        </div>

        {loading && categories.length === 0 ? (
          <div aria-hidden className="animate-pulse space-y-3 p-5">
            {[0, 1, 2].map((row) => <div key={row} className="h-16 rounded-xl bg-cream-deep/60" />)}
            <span className="sr-only" role="status">Loading categories…</span>
          </div>
        ) : categories.length ? (
          <ul className="divide-y divide-line/70">
            {categories.map((category) => {
              const draft = categoryDrafts[category.id] ?? category.name;
              const hasChanges = draft.trim() !== category.name;
              return (
                <li key={category.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cream text-forest">
                    <Boxes className="h-4 w-4" aria-hidden />
                  </span>
                  <label className="sr-only" htmlFor={`category-${category.id}`}>Category name</label>
                  <input
                    id={`category-${category.id}`}
                    className={`${inputClassName()} min-w-0 flex-1`}
                    value={draft}
                    maxLength={80}
                    onChange={(event) => setCategoryDrafts((current) => ({
                      ...current,
                      [category.id]: event.target.value,
                    }))}
                  />
                  <span className="text-xs text-muted">{category.productCount} products</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void saveCategory(category)}
                      disabled={!hasChanges || draft.trim().length < 2 || busyId !== null}
                      aria-label={`Save ${category.name} category`}
                      className="grid h-10 w-10 place-items-center rounded-xl border border-line text-forest hover:bg-fresh-soft disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Pencil className="h-4 w-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => void saveCategory(category, !category.isActive)}
                      disabled={hasChanges || busyId !== null}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${category.isActive ? "border-coral/30 text-coral hover:bg-coral-soft" : "border-fresh/60 text-forest hover:bg-fresh-soft"}`}
                    >
                      {category.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <span className={`rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase ${category.isActive ? "bg-fresh-soft text-forest" : "bg-coral-soft text-coral"}`}>
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : !error ? (
          <p className="px-6 py-10 text-center text-sm text-muted">No categories are available.</p>
        ) : null}
      </section>
    </div>
  );
}
