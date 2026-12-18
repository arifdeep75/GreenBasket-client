export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  unit: string;
  store: {
    name: string;
    address: string;
  };
  storeName: string;
  image: string;
  regularPrice: number;
  discountPercent: number;
  discountedPrice: number;
  hasDiscount: boolean;
  stock: number;
  inStock: boolean;
  isFeatured: boolean;
  createdAt: string | null;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type ProductListResult = {
  products: Product[];
  pagination: Pagination;
};

export type CategoryOption = {
  name: string;
  count: number;
};

export type StoreOption = {
  id: string;
  name: string;
  address: string;
  productCount: number;
};

export type ProductQuery = {
  category?: string;
  search?: string;
  featured?: boolean;
  offers?: boolean;
  store?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: "newest" | "price-asc" | "price-desc" | "discount";
};

export function formatTaka(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

export function savingsAmount(product: Pick<Product, "regularPrice" | "discountedPrice">): number {
  return Math.max(0, product.regularPrice - product.discountedPrice);
}

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

async function readJson<T>(response: Response): Promise<ApiEnvelope<T>> {
  try {
    return (await response.json()) as ApiEnvelope<T>;
  } catch {
    return {};
  }
}

export async function fetchProducts(
  query: ProductQuery = {},
  signal?: AbortSignal,
): Promise<ProductListResult> {
  const params = new URLSearchParams();

  if (query.category) params.set("category", query.category);
  if (query.search) params.set("search", query.search);
  if (query.featured) params.set("featured", "true");
  if (query.offers) params.set("offers", "true");
  if (query.store) params.set("store", query.store);
  if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.sort) params.set("sort", query.sort);

  const queryString = params.toString();
  let response: Response;

  try {
    response = await fetch(`/api/products${queryString ? `?${queryString}` : ""}`, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error("We couldn't reach the GreenBasket store. Please check your connection.");
  }

  const payload = await readJson<ProductListResult>(response);

  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "The store couldn't load products right now.");
  }

  return payload.data;
}

export async function fetchProduct(id: string, signal?: AbortSignal): Promise<Product> {
  let response: Response;

  try {
    response = await fetch(`/api/products/${encodeURIComponent(id)}`, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error("We couldn't reach the GreenBasket store. Please check your connection.");
  }

  const payload = await readJson<Product>(response);

  if (response.status === 404) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.message || "This product couldn't be loaded right now.");
  }

  return payload.data;
}

export async function fetchCategories(signal?: AbortSignal): Promise<CategoryOption[]> {
  let response: Response;

  try {
    response = await fetch("/api/products/categories", {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error("Categories couldn't be loaded right now.");
  }

  const payload = await readJson<CategoryOption[]>(response);

  if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
    throw new Error(payload.message || "Categories couldn't be loaded right now.");
  }

  return payload.data;
}

export async function fetchStores(signal?: AbortSignal): Promise<StoreOption[]> {
  let response: Response;

  try {
    response = await fetch("/api/products/stores", {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error("Stores couldn't be loaded right now.");
  }

  const payload = await readJson<StoreOption[]>(response);

  if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
    throw new Error(payload.message || "Stores couldn't be loaded right now.");
  }

  return payload.data;
}
