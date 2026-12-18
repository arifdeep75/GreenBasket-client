"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BadgePercent,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import {
  ProductGrid,
  ProductGridSkeleton,
  ProductsEmpty,
  ProductsError,
} from "@/components/shop/product-grid";
import {
  fetchCategories,
  fetchProducts,
  fetchStores,
  type CategoryOption,
  type Pagination,
  type Product,
  type ProductQuery,
  type StoreOption,
} from "@/lib/products";

const PAGE_SIZE = 12;

type SortValue = NonNullable<ProductQuery["sort"]>;

type ShopFilters = {
  category?: string;
  offers?: boolean;
  search?: string;
  store?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
};

const sortOptions: { value: SortValue; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "discount", label: "Biggest discount" },
];

function parsePriceParam(value: string | null): number | undefined {
  if (!value || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function parsePageParam(value: string | null): number {
  const parsed = Number(value ?? "1");
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function getPageItems(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];

  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) items.push("ellipsis");
    items.push(page);
  });

  return items;
}

export function ShopBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const resultsRef = useRef<HTMLDivElement>(null);

  const category = searchParams.get("category")?.trim() || "";
  const offersOnly = searchParams.get("offers") === "1";
  const search = searchParams.get("search")?.trim() || "";
  const store = searchParams.get("store")?.trim() || "";
  const minPrice = parsePriceParam(searchParams.get("minPrice"));
  const maxPrice = parsePriceParam(searchParams.get("maxPrice"));
  const page = parsePageParam(searchParams.get("page"));

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [sort, setSort] = useState<SortValue>("newest");

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetchCategories(controller.signal)
      .then((result) => {
        if (!cancelled) setCategories(result);
      })
      .catch(() => {
        // Category chips are a convenience; the grid still works without them.
      });

    fetchStores(controller.signal)
      .then((result) => {
        if (!cancelled) setStores(result);
      })
      .catch(() => {
        // The store dropdown is optional; shoppers can still browse all stores.
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetchProducts(
      {
        category: category || undefined,
        offers: offersOnly || undefined,
        search: search || undefined,
        store: store || undefined,
        minPrice,
        maxPrice,
        sort,
        page,
        limit: PAGE_SIZE,
      },
      controller.signal,
    )
      .then((result) => {
        if (cancelled) return;
        setProducts(result.products);
        setPagination(result.pagination);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setProducts([]);
        setPagination(null);
        setError(
          cause instanceof Error
            ? cause.message
            : "The shop couldn't load products right now.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [category, offersOnly, search, store, minPrice, maxPrice, page, sort, reloadKey]);

  const buildHref = useCallback(
    (next: ShopFilters) => {
      const params = new URLSearchParams();

      if (next.category) params.set("category", next.category);
      if (next.offers) params.set("offers", "1");
      if (next.search) params.set("search", next.search);
      if (next.store) params.set("store", next.store);
      if (next.minPrice !== undefined) params.set("minPrice", String(next.minPrice));
      if (next.maxPrice !== undefined) params.set("maxPrice", String(next.maxPrice));
      if (next.page && next.page > 1) params.set("page", String(next.page));

      const queryString = params.toString();
      return `${pathname}${queryString ? `?${queryString}` : ""}`;
    },
    [pathname],
  );

  const applyFilters = useCallback(
    (next: ShopFilters) => {
      setPriceError(null);
      const href = buildHref(next);
      const current = searchParams.toString();
      if (href === `${pathname}${current ? `?${current}` : ""}`) return;
      setProducts([]);
      setPagination(null);
      setError(null);
      setLoading(true);
      router.replace(href, { scroll: false });
    },
    [buildHref, pathname, router, searchParams],
  );

  const handleCategory = useCallback(
    (nextCategory: string) => {
      applyFilters({
        category: nextCategory,
        offers: offersOnly,
        search,
        store,
        minPrice,
        maxPrice,
      });
    },
    [applyFilters, offersOnly, search, store, minPrice, maxPrice],
  );

  const handleOffersToggle = useCallback(() => {
    applyFilters({
      category,
      offers: !offersOnly,
      search,
      store,
      minPrice,
      maxPrice,
    });
  }, [applyFilters, category, offersOnly, search, store, minPrice, maxPrice]);

  const handleSearchSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const value = String(formData.get("search") ?? "").trim();
      applyFilters({
        category,
        offers: offersOnly,
        search: value,
        store,
        minPrice,
        maxPrice,
      });
    },
    [applyFilters, category, offersOnly, store, minPrice, maxPrice],
  );

  const handleStoreChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      applyFilters({
        category,
        offers: offersOnly,
        search,
        store: event.target.value,
        minPrice,
        maxPrice,
      });
    },
    [applyFilters, category, offersOnly, search, minPrice, maxPrice],
  );

  const handlePriceSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const minRaw = String(formData.get("minPrice") ?? "").trim();
      const maxRaw = String(formData.get("maxPrice") ?? "").trim();
      const nextMin = minRaw === "" ? undefined : Number(minRaw);
      const nextMax = maxRaw === "" ? undefined : Number(maxRaw);

      if (
        (nextMin !== undefined && (!Number.isFinite(nextMin) || nextMin < 0)) ||
        (nextMax !== undefined && (!Number.isFinite(nextMax) || nextMax < 0))
      ) {
        setPriceError("Enter price limits as positive numbers.");
        return;
      }

      if (nextMin !== undefined && nextMax !== undefined && nextMin > nextMax) {
        setPriceError("Minimum price can't be higher than maximum price.");
        return;
      }

      applyFilters({
        category,
        offers: offersOnly,
        search,
        store,
        minPrice: nextMin,
        maxPrice: nextMax,
      });
    },
    [applyFilters, category, offersOnly, search, store],
  );

  const clearFilters = useCallback(() => {
    const input = document.getElementById("shop-search") as HTMLInputElement | null;
    if (input) input.value = "";
    applyFilters({});
  }, [applyFilters]);

  const handleSort = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      setSort(event.target.value as SortValue);
      setError(null);
      setLoading(true);
      if (page > 1) {
        applyFilters({
          category,
          offers: offersOnly,
          search,
          store,
          minPrice,
          maxPrice,
        });
      }
    },
    [applyFilters, category, offersOnly, search, store, minPrice, maxPrice, page],
  );

  const handlePageNavigate = useCallback(() => {
    setError(null);
    setLoading(true);
    resultsRef.current?.scrollIntoView({ block: "start" });
  }, []);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const hasActiveFilters =
    Boolean(category) ||
    offersOnly ||
    Boolean(search) ||
    Boolean(store) ||
    minPrice !== undefined ||
    maxPrice !== undefined;
  const total = pagination?.total ?? 0;
  const allCount = categories.reduce((sum, item) => sum + item.count, 0);
  const rangeStart =
    pagination && products.length > 0
      ? (pagination.page - 1) * pagination.limit + 1
      : 0;
  const rangeEnd =
    pagination && products.length > 0
      ? Math.min(pagination.total, rangeStart + products.length - 1)
      : 0;
  const pageItems = pagination ? getPageItems(pagination.page, pagination.totalPages) : [];
  const activeFilters: ShopFilters = {
    category: category || undefined,
    offers: offersOnly || undefined,
    search: search || undefined,
    store: store || undefined,
    minPrice,
    maxPrice,
  };

  return (
    <>
      <section className="relative overflow-hidden bg-cream pb-8 pt-10 sm:pt-14">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-fresh/10" />
          <div className="absolute right-1/4 top-10 hidden h-16 w-16 rotate-12 rounded-2xl bg-orange/15 lg:block" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-fresh-soft px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.17em] text-forest">
              <SlidersHorizontal className="h-3.5 w-3.5 text-orange" aria-hidden />
              The GreenBasket shop
            </span>
            <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.04em] text-forest sm:text-4xl lg:text-[2.9rem]">
                  Every fresh find, in one place.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
                  Browse live stock from neighbourhood stores, filter by aisle,
                  store and budget, and fill your basket with everyday essentials.
                </p>
              </div>

              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="flex w-full max-w-md items-center gap-2 rounded-full border border-line bg-white p-1.5 pl-4 shadow-soft focus-within:border-forest/40"
              >
                <Search className="h-4 w-4 shrink-0 text-forest/50" aria-hidden />
                <label htmlFor="shop-search" className="sr-only">
                  Search groceries
                </label>
                <input
                  key={search}
                  id="shop-search"
                  name="search"
                  type="search"
                  defaultValue={search}
                  placeholder="Search tomatoes, rice, bakery…"
                  className="h-10 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/60"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-forest px-5 text-sm font-semibold text-cream transition-colors hover:bg-forest-deep"
                >
                  Search
                </button>
              </form>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-label="Shop products" className="bg-cream pb-16 sm:pb-20 lg:pb-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="rounded-[1.85rem] border border-line/80 bg-white p-4 shadow-soft sm:p-5">
            <div className="flex flex-col gap-4">
              <div
                role="group"
                aria-label="Filter by category"
                className="flex flex-wrap gap-2"
              >
                <button
                  type="button"
                  onClick={() => handleCategory("")}
                  aria-pressed={!category}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition-colors ${
                    !category
                      ? "bg-forest text-cream shadow-soft"
                      : "bg-cream text-forest hover:bg-fresh-soft"
                  }`}
                >
                  All products
                  {allCount > 0 ? (
                    <span className="text-[0.68rem] font-bold opacity-70">{allCount}</span>
                  ) : null}
                </button>

                {categories.map((item) => {
                  const active = category === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handleCategory(item.name)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition-colors ${
                        active
                          ? "bg-forest text-cream shadow-soft"
                          : "bg-cream text-forest hover:bg-fresh-soft"
                      }`}
                    >
                      {item.name}
                      <span className="text-[0.68rem] font-bold opacity-70">{item.count}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={handleOffersToggle}
                  aria-pressed={offersOnly}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition-colors ${
                    offersOnly
                      ? "bg-orange text-forest-deep shadow-soft"
                      : "bg-orange-soft text-forest hover:bg-orange"
                  }`}
                >
                  <BadgePercent className="h-3.5 w-3.5" aria-hidden />
                  Offers only
                </button>
              </div>

              <div className="grid gap-4 border-t border-line/70 pt-4 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:items-end">
                <div>
                  <label
                    htmlFor="shop-store"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-muted"
                  >
                    Store
                  </label>
                  <div className="relative">
                    <MapPin
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/45"
                      aria-hidden
                    />
                    <select
                      id="shop-store"
                      value={store}
                      onChange={handleStoreChange}
                      className="h-11 w-full appearance-none rounded-2xl border border-line bg-white pl-10 pr-9 text-sm font-semibold text-forest outline-none transition-colors hover:border-forest/25 focus:border-forest"
                    >
                      <option value="">All stores</option>
                      {stores.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.productCount})
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/50"
                      aria-hidden
                    />
                  </div>
                </div>

                <form onSubmit={handlePriceSubmit} noValidate className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
                    Price range (৳)
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="shop-min-price" className="sr-only">
                      Minimum price in taka
                    </label>
                    <input
                      key={`min-${minPrice ?? "none"}`}
                      id="shop-min-price"
                      name="minPrice"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      defaultValue={minPrice !== undefined ? String(minPrice) : ""}
                      placeholder="Min ৳"
                      className="h-11 w-28 rounded-2xl border border-line bg-white px-4 text-sm font-semibold text-forest outline-none transition-colors hover:border-forest/25 focus:border-forest placeholder:font-medium placeholder:text-muted/60"
                    />
                    <span aria-hidden className="text-sm font-medium text-muted">
                      to
                    </span>
                    <label htmlFor="shop-max-price" className="sr-only">
                      Maximum price in taka
                    </label>
                    <input
                      key={`max-${maxPrice ?? "none"}`}
                      id="shop-max-price"
                      name="maxPrice"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      defaultValue={maxPrice !== undefined ? String(maxPrice) : ""}
                      placeholder="Max ৳"
                      className="h-11 w-28 rounded-2xl border border-line bg-white px-4 text-sm font-semibold text-forest outline-none transition-colors hover:border-forest/25 focus:border-forest placeholder:font-medium placeholder:text-muted/60"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-11 items-center justify-center rounded-2xl bg-forest px-5 text-sm font-semibold text-cream transition-colors hover:bg-forest-deep"
                    >
                      Apply price
                    </button>
                  </div>
                </form>
              </div>

              {priceError ? (
                <p role="alert" className="text-sm font-medium text-coral">
                  {priceError}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
              {loading ? (
                <span className="inline-flex items-center gap-2 font-medium">
                  <LoaderCircle className="h-4 w-4 animate-spin text-forest" aria-hidden />
                  Loading fresh stock…
                </span>
              ) : (
                <span aria-live="polite">
                  Showing{" "}
                  <strong className="font-bold text-forest">
                    {products.length > 0 ? `${rangeStart}–${rangeEnd}` : "0"}
                  </strong>{" "}
                  of <strong className="font-bold text-forest">{total}</strong>{" "}
                  {total === 1 ? "product" : "products"}
                  {category ? (
                    <>
                      {" "}
                      in <span className="font-semibold text-forest">{category}</span>
                    </>
                  ) : null}
                  {pagination ? (
                    <>
                      {" "}
                      · Page <strong className="font-bold text-forest">{pagination.page}</strong>{" "}
                      of <strong className="font-bold text-forest">{pagination.totalPages}</strong>
                    </>
                  ) : null}
                </span>
              )}

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:border-forest/25 hover:bg-fresh-soft"
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                  Clear filters
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="shop-sort" className="text-sm font-medium text-muted">
                Sort by
              </label>
              <select
                id="shop-sort"
                value={sort}
                onChange={handleSort}
                className="h-10 rounded-full border border-line bg-white px-4 text-sm font-semibold text-forest outline-none transition-colors hover:border-forest/25 focus:border-forest"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div ref={resultsRef} className="mt-5 scroll-mt-24">
            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : error ? (
              <ProductsError message={error} onRetry={retry} />
            ) : products.length === 0 ? (
              <ProductsEmpty
                title="No groceries match those filters"
                description={
                  search
                    ? `We couldn't find anything for “${search}”. Try a different word or clear the filters.`
                    : "Try another aisle or store, widen the price range, or browse everything in the shop."
                }
                actionLabel="Show all products"
                actionHref="/shop"
              />
            ) : (
              <>
                <ProductGrid products={products} priorityCount={4} />

                {pagination && pagination.totalPages > 1 ? (
                  <nav
                    aria-label="Shop pagination"
                    className="mt-10 flex flex-col items-center gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {pagination.hasPrevPage ? (
                        <Link
                          href={buildHref({ ...activeFilters, page: pagination.page - 1 })}
                          scroll={false}
                          onClick={handlePageNavigate}
                          aria-label="Previous page"
                          className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-line bg-white px-3.5 text-sm font-bold text-forest transition-colors hover:border-forest/25 hover:bg-fresh-soft"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden />
                          <span className="hidden sm:inline">Previous</span>
                        </Link>
                      ) : (
                        <span
                          aria-disabled="true"
                          className="inline-flex h-10 cursor-not-allowed items-center justify-center gap-1 rounded-xl border border-line/60 bg-cream/60 px-3.5 text-sm font-bold text-muted/50"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden />
                          <span className="hidden sm:inline">Previous</span>
                        </span>
                      )}

                      {pageItems.map((item, index) =>
                        item === "ellipsis" ? (
                          <span
                            key={`ellipsis-${index}`}
                            aria-hidden
                            className="grid h-10 min-w-10 place-items-center text-sm font-bold text-muted"
                          >
                            …
                          </span>
                        ) : item === pagination.page ? (
                          <span
                            key={item}
                            aria-current="page"
                            className="grid h-10 min-w-10 place-items-center rounded-xl bg-forest px-3 text-sm font-extrabold text-cream shadow-soft"
                          >
                            {item}
                          </span>
                        ) : (
                          <Link
                            key={item}
                            href={buildHref({ ...activeFilters, page: item })}
                            scroll={false}
                            onClick={handlePageNavigate}
                            aria-label={`Go to page ${item}`}
                            className="grid h-10 min-w-10 place-items-center rounded-xl border border-line bg-white px-3 text-sm font-bold text-forest transition-colors hover:border-forest/25 hover:bg-fresh-soft"
                          >
                            {item}
                          </Link>
                        ),
                      )}

                      {pagination.hasNextPage ? (
                        <Link
                          href={buildHref({ ...activeFilters, page: pagination.page + 1 })}
                          scroll={false}
                          onClick={handlePageNavigate}
                          aria-label="Next page"
                          className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-line bg-white px-3.5 text-sm font-bold text-forest transition-colors hover:border-forest/25 hover:bg-fresh-soft"
                        >
                          <span className="hidden sm:inline">Next</span>
                          <ChevronRight className="h-4 w-4" aria-hidden />
                        </Link>
                      ) : (
                        <span
                          aria-disabled="true"
                          className="inline-flex h-10 cursor-not-allowed items-center justify-center gap-1 rounded-xl border border-line/60 bg-cream/60 px-3.5 text-sm font-bold text-muted/50"
                        >
                          <span className="hidden sm:inline">Next</span>
                          <ChevronRight className="h-4 w-4" aria-hidden />
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                      Page {pagination.page} of {pagination.totalPages}
                    </p>
                  </nav>
                ) : null}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
