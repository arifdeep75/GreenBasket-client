"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BadgePercent,
  LoaderCircle,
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
  type CategoryOption,
  type Pagination,
  type Product,
  type ProductQuery,
} from "@/lib/products";

const PAGE_SIZE = 12;

type SortValue = NonNullable<ProductQuery["sort"]>;

const sortOptions: { value: SortValue; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "discount", label: "Biggest discount" },
];

export function ShopBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const resultsRef = useRef<HTMLDivElement>(null);

  const category = searchParams.get("category")?.trim() || "";
  const offersOnly = searchParams.get("offers") === "1";
  const search = searchParams.get("search")?.trim() || "";

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [sort, setSort] = useState<SortValue>("newest");
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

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
        sort,
        page: 1,
        limit: PAGE_SIZE,
      },
      controller.signal,
    )
      .then((result) => {
        if (cancelled) return;
        setProducts(result.products);
        setPagination(result.pagination);
        setError(null);
        setLoadMoreError(null);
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
  }, [category, offersOnly, search, sort, reloadKey]);

  const buildHref = useCallback(
    (next: { category?: string; offers?: boolean; search?: string }) => {
      const nextCategory = next.category ?? "";
      const nextOffers = next.offers ?? false;
      const nextSearch = next.search ?? "";
      const params = new URLSearchParams();

      if (nextCategory) params.set("category", nextCategory);
      if (nextOffers) params.set("offers", "1");
      if (nextSearch) params.set("search", nextSearch);

      const queryString = params.toString();
      return `${pathname}${queryString ? `?${queryString}` : ""}`;
    },
    [pathname],
  );

  const applyFilters = useCallback(
    (next: { category?: string; offers?: boolean; search?: string }) => {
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
      });
    },
    [applyFilters, offersOnly, search],
  );

  const handleOffersToggle = useCallback(() => {
    applyFilters({ category, offers: !offersOnly, search });
  }, [applyFilters, category, offersOnly, search]);

  const handleSearchSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const value = String(formData.get("search") ?? "").trim();
      applyFilters({ category, offers: offersOnly, search: value });
    },
    [applyFilters, category, offersOnly],
  );

  const clearFilters = useCallback(() => {
    const input = document.getElementById("shop-search") as HTMLInputElement | null;
    if (input) input.value = "";
    applyFilters({});
  }, [applyFilters]);

  const handleSort = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    setSort(event.target.value as SortValue);
    setLoading(true);
    setError(null);
  }, []);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const loadMore = useCallback(async () => {
    if (!pagination?.hasNextPage || loadingMore) return;
    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const result = await fetchProducts({
        category: category || undefined,
        offers: offersOnly || undefined,
        search: search || undefined,
        sort,
        page: pagination.page + 1,
        limit: PAGE_SIZE,
      });

      setProducts((current) => {
        const existing = new Set(current.map((product) => product.id));
        return [...current, ...result.products.filter((product) => !existing.has(product.id))];
      });
      setPagination(result.pagination);
    } catch (cause: unknown) {
      setLoadMoreError(
        cause instanceof Error ? cause.message : "More products couldn't be loaded.",
      );
    } finally {
      setLoadingMore(false);
    }
  }, [pagination, loadingMore, category, offersOnly, search, sort]);

  const hasActiveFilters = Boolean(category) || offersOnly || Boolean(search);
  const total = pagination?.total ?? 0;
  const allCount = categories.reduce((sum, item) => sum + item.count, 0);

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
                  Browse live stock from neighbourhood stores, filter by aisle and
                  fill your basket with everyday essentials.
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
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
                  Showing <strong className="font-bold text-forest">{products.length}</strong> of{" "}
                  <strong className="font-bold text-forest">{total}</strong>{" "}
                  {total === 1 ? "product" : "products"}
                  {category ? (
                    <>
                      {" "}
                      in <span className="font-semibold text-forest">{category}</span>
                    </>
                  ) : null}
                </span>
              )}

              {hasActiveFilters ? (
                <>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:border-forest/25 hover:bg-fresh-soft"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                    Clear filters
                  </button>
                </>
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

          <div ref={resultsRef} className="mt-5">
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
                    : "Try another aisle, clear the offers filter, or browse everything in the shop."
                }
                actionLabel="Show all products"
                actionHref="/shop"
              />
            ) : (
              <>
                <ProductGrid products={products} priorityCount={4} />

                {pagination?.hasNextPage ? (
                  <div className="mt-10 flex flex-col items-center gap-2">
                    {loadMoreError ? (
                      <p role="alert" className="text-sm font-medium text-coral">
                        {loadMoreError}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={loadingMore}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-forest/15 bg-white px-7 py-3.5 text-sm font-semibold text-forest shadow-soft transition-all hover:-translate-y-0.5 hover:border-forest/30 hover:bg-fresh-soft disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {loadingMore ? (
                        <>
                          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                          Loading more…
                        </>
                      ) : (
                        `Load ${Math.max(0, total - products.length)} more products`
                      )}
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
