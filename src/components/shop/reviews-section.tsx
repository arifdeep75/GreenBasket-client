"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { asRole } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";

type Review = {
  _id: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

type CustomerOrder = {
  _id?: string;
  id?: string;
  status: string;
  items?: Array<{ productId: string }>;
};

export function ReviewsSection({ productId }: { productId: string }) {
  const { data: session } = authClient.useSession();
  const isCustomer = Boolean(session?.user) && asRole(session?.user?.role) === "user";
  const [reviews, setReviews] = useState<Review[]>([]);
  const [average, setAverage] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [orderId, setOrderId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/bonus/reviews/${encodeURIComponent(productId)}`, { cache: "no-store" })
      .then((response) => response.json())
      .then((payload: { success?: boolean; data?: { reviews?: Review[]; average?: number } }) => {
        if (cancelled || !payload.success || !payload.data) return;
        setReviews(payload.data.reviews ?? []);
        setAverage(payload.data.average ?? 0);
      })
      .catch(() => undefined);

    if (!isCustomer) {
      return () => {
        cancelled = true;
      };
    }

    fetch("/api/customer/orders?limit=50", { credentials: "include", cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        if (cancelled) return;
        const order = ((payload.data?.orders ?? []) as CustomerOrder[]).find(
          (item) =>
            item.status === "delivered" &&
            item.items?.some((entry) => String(entry.productId) === productId),
        );
        setOrderId(order?._id ?? order?.id ?? "");
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [productId, isCustomer, reloadKey]);

  const effectiveOrderId = isCustomer ? orderId : "";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!effectiveOrderId) {
      toast.error("Only delivered purchased products can be reviewed.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/bonus/reviews", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, orderId: effectiveOrderId, rating, comment }),
      });
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !payload.success) {
        toast.error(payload.message || "Review couldn't be submitted.");
        return;
      }

      toast.success("Review submitted.");
      setComment("");
      setRating(5);
      setReloadKey((key) => key + 1);
    } catch {
      toast.error("Review couldn't be submitted right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-16 rounded-[1.75rem] border border-line bg-white p-6 shadow-soft">
      <h2 className="font-display text-2xl font-bold text-forest">Reviews</h2>
      <p className="mt-1 text-sm text-muted">
        {average.toFixed(1)} average · {reviews.length} review(s)
      </p>
      {effectiveOrderId ? (
        <form onSubmit={submit} className="mt-5 rounded-2xl bg-cream p-4">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                type="button"
                key={value}
                onClick={() => setRating(value)}
                disabled={submitting}
                aria-label={`${value} stars`}
              >
                <Star
                  className={`h-6 w-6 ${
                    value <= rating ? "fill-orange text-orange" : "text-line"
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            required
            minLength={3}
            value={comment}
            disabled={submitting}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Share your experience…"
            className="mt-3 w-full rounded-xl border border-line bg-white p-3 text-sm outline-none focus:border-forest/40"
          />
          <button
            type="submit"
            disabled={submitting}
            className="mt-3 rounded-full bg-forest px-5 py-2.5 text-sm font-bold text-cream hover:bg-forest-deep disabled:opacity-60"
          >
            {submitting ? "Submitting…" : "Submit review"}
          </button>
        </form>
      ) : null}
      <div className="mt-6 space-y-4">
        {reviews.map((review) => (
          <article key={review._id} className="border-t border-line pt-4">
            <p className="font-bold text-forest">{review.customerName}</p>
            <p className="text-xs text-orange">
              {"★".repeat(review.rating)}
              {"☆".repeat(5 - review.rating)}
            </p>
            <p className="mt-1 text-sm text-muted">{review.comment}</p>
          </article>
        ))}
        {!reviews.length ? <p className="text-sm text-muted">No reviews yet.</p> : null}
      </div>
    </section>
  );
}
