"use client";

import { useCallback, useEffect, useState } from "react";
import RatingDisplay from "@/components/ui/RatingDisplay";

interface AdminReviewDTO {
  _id: string;
  rating: number;
  title?: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user?: { name?: string; email?: string };
  product?: { name?: string };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReviewDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/reviews", {
        credentials: "include",
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { reviews?: AdminReviewDTO[] };
        setReviews(data.reviews ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/reviews", {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (active && res.ok) {
          const data = (await res.json()) as { reviews?: AdminReviewDTO[] };
          if (active) setReviews(data.reviews ?? []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id: string) => {
    await fetch(`/api/reviews/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    await loadReviews();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Community</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
          Review Moderation
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
          Monitor verified customer product reviews.
        </p>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse bg-line/40" />
      ) : reviews.length === 0 ? (
        <div className="border border-dashed border-line-strong bg-canvas p-12 text-center text-sm text-muted">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="border border-line bg-canvas">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="font-display text-lg font-medium text-ink">
              Customer Reviews
            </h2>
            <span className="text-xs text-muted">
              {reviews.length} review{reviews.length === 1 ? "" : "s"}
            </span>
          </div>

          <ul className="divide-y divide-line">
            {reviews.map((rev) => (
              <li key={rev._id} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-medium text-ink">
                        {rev.product?.name || "Product"}
                      </p>
                      {rev.isVerifiedPurchase && (
                        <span className="border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-success">
                          Verified Purchase
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <RatingDisplay rating={rev.rating} />
                      {rev.title && (
                        <span className="text-sm font-medium text-ink">
                          {rev.title}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 max-w-3xl text-sm leading-7 text-muted">
                      {rev.comment}
                    </p>

                    <p className="mt-3 text-xs text-muted">
                      {rev.user?.name || rev.user?.email || "Customer"} ·{" "}
                      {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleDelete(rev._id)}
                    className="border border-danger/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-danger transition hover:bg-danger/5"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
