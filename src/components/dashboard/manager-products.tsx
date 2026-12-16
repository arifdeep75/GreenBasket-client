"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  Boxes,
  ImagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { fetchCategories, formatTaka, type CategoryOption, type Product } from "@/lib/products";

type ManagerStore = { id: string; name: string; address: string };
type ManagerProductsData = { store: ManagerStore; products: Product[] };
type ProductFormState = {
  name: string;
  description: string;
  category: string;
  unit: string;
  regularPrice: string;
  discountPercent: string;
  stock: string;
};

const EMPTY_FORM: ProductFormState = {
  name: "",
  description: "",
  category: "",
  unit: "",
  regularPrice: "",
  discountPercent: "0",
  stock: "0",
};

async function readManagerProducts(response: Response): Promise<ManagerProductsData> {
  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: ManagerProductsData;
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "Your store products couldn't be loaded.");
  }
  return payload.data;
}

export function ManagerProducts() {
  const [data, setData] = useState<ManagerProductsData | null>(null);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const reloadProducts = useCallback(() => {
    setLoading(true);
    setProductsError(null);
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/manager/products", {
        credentials: "include",
        cache: "no-store",
      })
      .then(readManagerProducts)
      .then((products) => {
        if (cancelled) return;
        setData(products);
        setProductsError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setProductsError(
          cause instanceof Error ? cause.message : "Your store products couldn't be loaded.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    let cancelled = false;
    fetchCategories()
      .then((options) => {
        if (cancelled) return;
        if (options.length === 0) {
          setCategoryError("Product categories couldn't be loaded. Refresh and try again.");
          return;
        }
        setCategories(options);
        setForm((current) => ({
          ...current,
          category: current.category || options[0]?.name || "",
        }));
        setCategoryError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setCategoryError(
          cause instanceof Error ? cause.message : "Product categories couldn't be loaded.",
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function resetForm() {
    setForm({ ...EMPTY_FORM, category: categories[0]?.name ?? "" });
    setEditingId(null);
    setImageFile(null);
    if (imageInputRef.current) imageInputRef.current.value = "";
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      unit: product.unit,
      regularPrice: String(product.regularPrice),
      discountPercent: String(product.discountPercent),
      stock: String(product.stock),
    });
    setImageFile(null);
    document.getElementById("manager-product-form")?.scrollIntoView({ behavior: "smooth" });
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!editingId && !imageFile) {
      toast.error("Choose a product image before adding the product.");
      return;
    }
    if (categoryError || categories.length === 0) {
      toast.error(categoryError || "Product categories aren't available.");
      return;
    }

    setSubmitting(true);
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    if (imageFile) body.append("image", imageFile);

    try {
      const response = await fetch(
        editingId ? `/api/manager/products/${encodeURIComponent(editingId)}` : "/api/manager/products",
        {
          method: editingId ? "PATCH" : "POST",
          credentials: "include",
          body,
        },
      );
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "The product couldn't be saved.");
      }

      const wasEditing = Boolean(editingId);
      resetForm();
      toast.success(wasEditing ? "Product updated." : "Product added to your store.");
      reloadProducts();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "The product couldn't be saved. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteProduct(product: Product) {
    if (deletingId) return;
    if (!window.confirm(`Remove "${product.name}" from your store?`)) return;

    setDeletingId(product.id);
    try {
      const response = await fetch(`/api/manager/products/${encodeURIComponent(product.id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "The product couldn't be removed.");
      }
      toast.success(`${product.name} removed from your store.`);
      reloadProducts();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "The product couldn't be removed. Try again.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-orange-soft px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-forest">
            <Boxes className="h-3.5 w-3.5" aria-hidden />
            My Store
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-forest">
            Products and inventory
          </h2>
        </div>
        {data?.store ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-forest shadow-soft">
            <Store className="h-4 w-4 text-orange" aria-hidden />
            {data.store.name}
          </span>
        ) : null}
      </div>

      <form
        id="manager-product-form"
        onSubmit={saveProduct}
        className="rounded-[1.75rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-forest">
              {editingId ? "Edit product" : "Add a product"}
            </h3>
            <p className="mt-1 text-sm text-muted">
              Products are automatically assigned to your store.
            </p>
          </div>
          {editingId ? (
            <button type="button" onClick={resetForm} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-xs font-semibold text-forest hover:bg-cream">
              <X className="h-3.5 w-3.5" aria-hidden />
              Cancel edit
            </button>
          ) : null}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold text-forest">
            Product name
            <input required minLength={2} maxLength={100} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Fresh spinach" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
          </label>

          <label className="text-sm font-semibold text-forest">
            Grocery category
            <select required value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} disabled={categories.length === 0} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40 disabled:opacity-50">
              {categories.map((category) => <option key={category.name} value={category.name}>{category.name}</option>)}
            </select>
            {categoryError ? <span className="mt-1 block text-xs font-medium text-coral">{categoryError}</span> : null}
          </label>

          <label className="text-sm font-semibold text-forest">
            Unit
            <input required maxLength={40} value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} placeholder="e.g. 1 kg, 500 g, each" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
          </label>

          <label className="text-sm font-semibold text-forest">
            Price (৳)
            <input required type="number" min="0.01" max="1000000" step="0.01" value={form.regularPrice} onChange={(event) => setForm((current) => ({ ...current, regularPrice: event.target.value }))} placeholder="0.00" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
          </label>

          <label className="text-sm font-semibold text-forest">
            Discount (%)
            <input type="number" min="0" max="90" step="1" value={form.discountPercent} onChange={(event) => setForm((current) => ({ ...current, discountPercent: event.target.value }))} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
          </label>

          <label className="text-sm font-semibold text-forest">
            Stock quantity
            <input required type="number" min="0" max="1000000" step="1" value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
          </label>

          <label className="text-sm font-semibold text-forest sm:col-span-2 lg:col-span-3">
            Description
            <textarea required minLength={10} maxLength={2000} rows={3} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Describe freshness, origin, or helpful product details" className="mt-2 w-full resize-y rounded-xl border border-line bg-cream/60 px-3 py-2.5 text-sm font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-fresh/40" />
          </label>

          <label className="text-sm font-semibold text-forest sm:col-span-2 lg:col-span-3">
            Product image {editingId ? "(optional — choose a replacement)" : ""}
            <span className="mt-2 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-forest/25 bg-fresh-soft/40 px-4 py-3 text-sm font-medium text-forest hover:bg-fresh-soft">
              <ImagePlus className="h-5 w-5 shrink-0 text-forest" aria-hidden />
              <span className="min-w-0 flex-1 truncate">
                {imageFile ? imageFile.name : editingId ? "Choose a new JPEG, PNG, or WebP image" : "Choose a JPEG, PNG, or WebP image (max 5 MB)"}
              </span>
              <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" required={!editingId} onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} className="sr-only" />
            </span>
            {editingId && data?.products.find((product) => product.id === editingId) ? (
              <span className="mt-2 flex items-center gap-2 text-xs font-normal text-muted">
                <span className="relative h-10 w-10 overflow-hidden rounded-lg bg-cream">
                  <Image src={data.products.find((product) => product.id === editingId)?.image ?? ""} alt="" fill sizes="40px" className="object-cover" />
                </span>
                Current image
              </span>
            ) : null}
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={submitting || Boolean(categoryError) || categories.length === 0} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-soft transition-colors hover:bg-forest-deep disabled:cursor-wait disabled:opacity-60">
            {editingId ? <Pencil className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
            {submitting ? "Saving…" : editingId ? "Save changes" : "Add product"}
          </button>
          {!editingId ? <p className="text-xs text-muted">Image uploads are securely stored with GreenBasket.</p> : null}
        </div>
      </form>

      <section className="overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-soft">
        <div className="flex items-center justify-between gap-4 border-b border-line/70 px-5 py-4 sm:px-6">
          <div>
            <h3 className="font-display text-lg font-bold text-forest">All store products</h3>
            <p className="mt-0.5 text-xs text-muted">
              {loading ? "Refreshing inventory…" : `${data?.products.length ?? 0} active products`}
            </p>
          </div>
          <button type="button" onClick={reloadProducts} aria-label="Refresh store products" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-forest hover:bg-fresh-soft">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
          </button>
        </div>

        {loading && !data ? (
          <div aria-hidden className="animate-pulse space-y-3 p-5">
            {[0, 1, 2].map((item) => <div key={item} className="h-24 rounded-2xl bg-cream-deep/60" />)}
            <span className="sr-only" role="status">Loading your store products…</span>
          </div>
        ) : productsError ? (
          <div role="alert" className="flex items-center justify-between gap-4 p-6">
            <div className="flex items-center gap-3 text-sm text-coral">
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
              {productsError}
            </div>
            <button type="button" onClick={reloadProducts} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-cream">Try again</button>
          </div>
        ) : !data || data.products.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-fresh-soft text-forest"><Boxes className="h-6 w-6" aria-hidden /></span>
            <p className="mt-4 font-display font-bold text-forest">Your store shelves are empty</p>
            <p className="mt-1 text-sm text-muted">Add your first product using the form above.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line/70">
            {data.products.map((product) => (
              <li key={product.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:flex-nowrap sm:px-6">
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream">
                  <Image src={product.image} alt={product.name} fill sizes="64px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display font-bold text-forest">{product.name}</p>
                  <p className="truncate text-xs text-muted">{product.category} · {product.unit}</p>
                  <p className="mt-1 text-xs font-semibold text-forest">
                    {formatTaka(product.discountedPrice)}{product.hasDiscount ? <span className="ml-2 text-muted line-through">{formatTaka(product.regularPrice)}</span> : null}
                  </p>
                </div>
                <div className={`rounded-full px-3 py-1 text-xs font-bold ${product.stock <= 0 ? "bg-coral-soft text-coral" : product.stock <= 5 ? "bg-orange-soft text-forest" : "bg-fresh-soft text-forest"}`}>
                  {product.stock <= 0 ? "Out of stock" : `${product.stock} in stock`}
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`} className="grid h-10 w-10 place-items-center rounded-full border border-line text-forest hover:bg-fresh-soft">
                    <Pencil className="h-4 w-4" aria-hidden />
                  </button>
                  <button type="button" onClick={() => void deleteProduct(product)} disabled={deletingId === product.id} aria-label={`Delete ${product.name}`} className="grid h-10 w-10 place-items-center rounded-full border border-coral/25 text-coral hover:bg-coral-soft disabled:opacity-50">
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
