"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

type Coupon = { _id: string; code: string; type: "percentage"|"fixed"; value: number; minSubtotal: number; isActive: boolean };

export function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percentage"|"fixed">("percentage");
  const [value, setValue] = useState("10");

  async function load() {
    const response = await fetch("/api/bonus/coupons", { credentials: "include" });
    const payload = await response.json();
    if (response.ok) setCoupons(payload.data ?? []);
  }
  useEffect(() => {
    let cancelled = false;
    fetch("/api/bonus/coupons", { credentials: "include" })
      .then((response) => response.json())
      .then((payload) => { if (!cancelled) setCoupons(payload.data ?? []); });
    return () => { cancelled = true; };
  }, []);

  async function createCoupon(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/bonus/coupons", {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, type, value: Number(value), isActive: true }),
    });
    const payload = await response.json();
    if (!response.ok) { toast.error(payload.message || "Coupon couldn't be created."); return; }
    toast.success("Coupon created.");
    setCode(""); await load();
  }

  return (
    <section>
      <h2 className="font-display text-xl font-bold text-forest">Coupons</h2>
      <form onSubmit={createCoupon} className="mt-4 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-4">
        <input required value={code} onChange={(event) => setCode(event.target.value)} placeholder="Code" className="h-11 rounded-xl border border-line px-3" />
        <select value={type} onChange={(event) => setType(event.target.value as "percentage"|"fixed")} className="h-11 rounded-xl border border-line px-3"><option value="percentage">Percentage</option><option value="fixed">Fixed amount</option></select>
        <input required type="number" min="0.01" value={value} onChange={(event) => setValue(event.target.value)} className="h-11 rounded-xl border border-line px-3" />
        <button className="h-11 rounded-xl bg-forest text-sm font-bold text-cream">Create coupon</button>
      </form>
      <div className="mt-5 space-y-2">{coupons.map((coupon) => <div key={coupon._id} className="flex justify-between rounded-xl border border-line bg-white p-4 text-sm"><b>{coupon.code}</b><span>{coupon.type === "percentage" ? `${coupon.value}%` : `৳${coupon.value}`}</span></div>)}</div>
    </section>
  );
}
