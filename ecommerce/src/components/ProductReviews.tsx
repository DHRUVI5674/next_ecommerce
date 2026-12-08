"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuthStore } from "@/lib/stores/auth.store";

interface ReviewItem {
  _id: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  userName: string;
  userId: string;
}

interface ProductReviewsProps {
  productId: string;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const user = useAuthStore((s) => s.user);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [distribution, setDistribution] = useState<Record<number, number>>({
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  });
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch(`/api/reviews?productId=${productId}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        reviews?: ReviewItem[];
        averageRating?: number;
        distribution?: Record<number, number>;
      };
      setReviews(data.reviews ?? []);
      setAverageRating(data.averageRating ?? 0);
      if (data.distribution) setDistribution(data.distribution);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    let active = true;
    fetch(`/api/reviews?productId=${productId}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            reviews?: ReviewItem[];
            averageRating?: number;
            distribution?: Record<number, number>;
          } | null
        ) => {
          if (!active || !data) return;
          setReviews(data.reviews ?? []);
          setAverageRating(data.averageRating ?? 0);
          if (data.distribution) setDistribution(data.distribution);
        }
      )
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId, rating, title, comment }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!res.ok) {
        setError(data.message || "Unable to submit review.");
        return;
      }

      setTitle("");
      setComment("");
      setMessage("Thank you! Your review has been published.");
      await loadReviews();
    } catch {
      setError("Unable to submit review right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    const res = await fetch(`/api/reviews/${reviewId}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) {
      await loadReviews();
    }
  };

  return (
    <section className="mt-20 border-t border-line pt-14">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow">Customer Feedback</p>
          <h2 className="mt-3 font-display text-2xl font-medium tracking-tight text-ink md:text-3xl">
            Reviews &amp; Ratings
          </h2>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-4xl font-medium text-ink">
              {averageRating > 0 ? averageRating.toFixed(1) : "0.0"}
            </span>
            <span className="text-sm text-muted">
              / 5 · {reviews.length}{" "}
              {reviews.length === 1 ? "review" : "reviews"}
            </span>
          </div>

          <div className="mt-6 space-y-2.5 text-xs text-muted">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = distribution[star] ?? 0;
              const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-3">
                  <span className="w-8 tabular-nums">{star} ★</span>
                  <div className="h-1.5 flex-1 bg-line">
                    <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-right tabular-nums">{count}</span>
                </div>
              );
            })}
          </div>

          {user && (
            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-4 border border-line bg-surface p-6"
            >
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink">
                Write a Review
              </h3>
              {error && <p className="text-xs text-danger">{error}</p>}
              {message && <p className="text-xs text-success">{message}</p>}

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Rating
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition focus:border-ink"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Star" : "Stars"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Title (optional)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Summary of your experience"
                  className="w-full border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-ink"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts on this product…"
                  className="w-full border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-ink"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-brand px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft disabled:opacity-60"
              >
                {submitting ? "Submitting…" : "Submit Review"}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-8">
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((item) => (
                <div key={item} className="h-36 animate-pulse bg-surface" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="border border-dashed border-line-strong bg-surface p-12 text-center">
              <p className="font-display text-lg font-medium text-ink">
                No reviews yet
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-muted">
                Verified buyers can be the first to review this product.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="border border-line bg-canvas p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm tracking-[0.2em] text-gold">
                        {"★".repeat(rev.rating)}
                        <span className="text-line-strong">
                          {"★".repeat(5 - rev.rating)}
                        </span>
                      </p>
                      {rev.title && (
                        <h3 className="mt-2 font-display text-lg font-medium text-ink">
                          {rev.title}
                        </h3>
                      )}
                    </div>
                    {rev.isVerifiedPurchase && (
                      <span className="shrink-0 border border-line-strong px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-success">
                        Verified Purchase
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-7 text-muted">
                    {rev.comment}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[11px] uppercase tracking-[0.14em] text-muted">
                    <span>
                      {rev.userName} ·{" "}
                      {new Date(rev.createdAt).toLocaleDateString("en-IN")}
                    </span>
                    {user &&
                      (user._id === rev.userId || user.role === "ADMIN") && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(rev._id)}
                          className="text-danger transition hover:text-ink"
                        >
                          Delete
                        </button>
                      )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
