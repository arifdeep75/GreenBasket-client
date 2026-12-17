"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Package, Store } from "lucide-react";

type StoreInfo = { id: string; name: string; address: string; productCount: number };

export function StoreDirectory() {
  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/products/stores", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.message || "Stores couldn't be loaded.");
        return payload.data as StoreInfo[];
      })
      .then((data) => { if (!cancelled) setStores(data); })
      .catch((cause) => { if (!cancelled) setError(cause instanceof Error ? cause.message : "Stores couldn't be loaded."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <span className="inline-flex items-center gap-2 rounded-full bg-fresh-soft px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.17em] text-forest">
        <Store className="h-3.5 w-3.5 text-orange" />
        Neighbourhood stores
      </span>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-forest sm:text-4xl">Browse by store</h1>
      {loading ? <p className="mt-8 text-sm text-muted">Loading stores…</p> : null}
      {error ? <p role="alert" className="mt-8 rounded-2xl bg-coral-soft p-4 text-sm text-coral">{error}</p> : null}
      {!loading && !error && !stores.length ? <p className="mt-8 rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">No active stores are available.</p> : null}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stores.map((store) => (
          <article key={store.id} className="rounded-[1.75rem] border border-line/80 bg-white p-5 shadow-soft">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-fresh-soft text-forest"><Store className="h-5 w-5" /></span>
            <h2 className="mt-4 font-display text-xl font-bold text-forest">{store.name}</h2>
            {store.address ? <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-muted"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{store.address}</p> : null}
            <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-muted"><Package className="h-4 w-4" />{store.productCount} active product(s)</p>
            <Link href={`/shop?search=${encodeURIComponent(store.name)}`} className="mt-5 inline-flex rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream">Browse products</Link>
          </article>
        ))}
      </div>
    </section>
  );
}
