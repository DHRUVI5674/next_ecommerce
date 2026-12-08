"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";

interface OrderSummary {
  _id: string;
  orderNumber: string;
  total: number;
  status: string;
  paymentMethod: string;
}

export default function OrderSuccessPage() {
  const params = useParams<{ id: string }>();
  const orderId = params?.id;

  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!orderId) return;

    fetch(`/api/orders/${orderId}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { order?: OrderSummary } | null) => {
        if (active && data?.order) setOrder(data.order);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="mx-auto h-14 w-14 animate-pulse bg-line/60" />
        <div className="mx-auto h-6 w-64 animate-pulse bg-line/50" />
        <div className="mx-auto h-4 w-48 animate-pulse bg-line/40" />
        <div className="mx-auto h-12 w-full max-w-md animate-pulse bg-line/40" />
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-2xl py-16 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center border border-success/30 bg-success/5">
        <svg
          viewBox="0 0 24 24"
          className="h-7 w-7 text-success"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          aria-hidden
        >
          <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>

      <p className="eyebrow mt-8">Order Confirmed</p>

      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-ink md:text-5xl">
        Thank you for shopping with AVORA.
      </h1>

      {order ? (
        <div className="mt-8 border border-line bg-surface p-6 text-left sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                Order Number
              </p>
              <p className="mt-1 font-display text-xl font-medium text-ink">
                #{order.orderNumber}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted">Payment Method</dt>
              <dd className="font-medium text-ink">{order.paymentMethod}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Order Total</dt>
              <dd className="font-display text-lg font-medium text-ink">
                ₹{order.total.toLocaleString("en-IN")}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="mt-6 text-sm leading-7 text-muted">
          Your order has been placed successfully.
        </p>
      )}

      <p className="mt-6 text-sm leading-7 text-muted">
        We have received your Cash on Delivery order and will begin processing it
        shortly. You&apos;ll find updates in your order timeline as it progresses.
      </p>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link
          href="/orders"
          className="bg-brand px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
        >
          View My Orders
        </Link>
        <Link
          href="/products"
          className="border border-ink px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-ink hover:text-white"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  );
}
