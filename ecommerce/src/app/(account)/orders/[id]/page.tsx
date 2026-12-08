"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
import { canChangeStatus } from "@/lib/order-status";

interface OrderItem {
  productId: string;
  name: string;
  slug?: string;
  image?: string;
  price: number;
  quantity: number;
  variant: string;
}

interface StatusHistoryEntry {
  status: string;
  note?: string;
  updatedAt: string;
}

interface OrderDetail {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  trackingNumber?: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
}

const PAYMENT_TONE: Record<string, string> = {
  PAID: "border-success/30 bg-success/10 text-success",
  PENDING: "border-gold/40 bg-gold/10 text-gold",
  FAILED: "border-danger/30 bg-danger/10 text-danger",
  REFUNDED: "border-line-strong bg-surface text-muted",
};

function humanize(status: string): string {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = params?.id;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!orderId) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setError("Unable to load this order.");
        return;
      }
      const data = (await res.json()) as { order?: OrderDetail };
      setOrder(data.order ?? null);
    } catch {
      setError("Unable to load this order.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    fetch(`/api/orders/${orderId}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setError("Unable to load this order.");
          return;
        }
        const data = (await res.json()) as { order?: OrderDetail };
        if (active) setOrder(data.order ?? null);
      })
      .catch(() => {
        if (active) setError("Unable to load this order.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  const act = async (status: "CANCELLED" | "RETURN_REQUESTED") => {
    const isCancel = status === "CANCELLED";
    const reason = window.prompt(
      isCancel
        ? "Why would you like to cancel this order? (required)"
        : "Why would you like to return this order? (required)"
    );
    if (!reason || !reason.trim()) {
      setError("A reason is required.");
      return;
    }
    if (
      !window.confirm(
        isCancel
          ? "Cancel this order? This cannot be undone."
          : "Submit a return request for this order?"
      )
    ) {
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status, note: reason.trim() }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setError(data.message || "Unable to update the order.");
        return;
      }
      setNotice(data.message || "Order updated.");
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-20 animate-pulse bg-line/50" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="h-72 animate-pulse bg-line/50 lg:col-span-2" />
          <div className="h-72 animate-pulse bg-line/50" />
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="border border-danger/30 bg-danger/5 px-5 py-4 text-sm text-danger">
        {error}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
        <h1 className="font-display text-xl font-medium text-ink">
          Order not found
        </h1>
        <p className="mt-2 text-sm text-muted">
          We couldn&apos;t find this order. It may have been removed.
        </p>
        <Link
          href="/orders"
          className="mt-7 inline-block bg-brand px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-10">
      <div>
        <Link
          href="/orders"
          className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold transition hover:text-ink"
        >
          ← All Orders
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">
              Order #{order.orderNumber}
            </h1>
            <p className="mt-2 text-sm text-muted">
              Placed on {new Date(order.createdAt).toLocaleString("en-IN")}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {error && (
        <div className="border border-danger/30 bg-danger/5 px-5 py-4 text-sm text-danger">
          {error}
        </div>
      )}
      {notice && (
        <div className="border border-success/30 bg-success/5 px-5 py-4 text-sm text-success">
          {notice}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="border border-line bg-canvas p-6 lg:p-8">
            <h2 className="font-display text-xl font-medium text-ink">Items</h2>

            <ul className="mt-5 divide-y divide-line">
              {order.items.map((item, idx) => {
                const href = item.slug
                  ? `/products/${item.slug}`
                  : `/products/${item.productId}`;
                return (
                  <li
                    key={`${item.productId}-${idx}`}
                    className="flex items-center gap-4 py-4"
                  >
                    <Link
                      href={href}
                      className="relative h-16 w-16 shrink-0 overflow-hidden border border-line bg-surface"
                    >
                      <ProductImage
                        src={item.image || "/images/placeholder.svg"}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={href}
                        className="text-sm font-medium text-ink transition hover:text-gold"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted">
                        {item.variant} × {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-medium text-ink">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-6 space-y-2.5 border-t border-line pt-6 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="text-ink">
                  ₹{order.subtotal.toLocaleString("en-IN")}
                </dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted">Discount</dt>
                  <dd className="text-success">
                    −₹{order.discount.toLocaleString("en-IN")}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="text-ink">
                  {order.shippingCost === 0
                    ? "Free"
                    : `₹${order.shippingCost.toLocaleString("en-IN")}`}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3.5">
                <dt className="font-medium text-ink">Total</dt>
                <dd className="font-display text-xl font-medium text-ink">
                  ₹{order.total.toLocaleString("en-IN")}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border border-line bg-canvas p-6">
            <h2 className="font-display text-lg font-medium text-ink">
              Shipping Address
            </h2>
            <div className="mt-4 space-y-1 text-sm leading-6 text-muted">
              <p className="font-medium text-ink">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p>{order.shippingAddress.phone}</p>
            </div>
            {order.trackingNumber && (
              <p className="mt-4 border-t border-line pt-4 text-sm">
                <span className="text-muted">Tracking: </span>
                <span className="font-medium text-ink">
                  {order.trackingNumber}
                </span>
              </p>
            )}
          </div>

          <div className="border border-line bg-canvas p-6">
            <h2 className="font-display text-lg font-medium text-ink">Payment</h2>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-ink">{order.paymentMethod}</span>
              <span
                className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                  PAYMENT_TONE[order.paymentStatus] ??
                  "border-line-strong bg-surface text-muted"
                }`}
              >
                {humanize(order.paymentStatus)}
              </span>
            </div>
          </div>

          {(canChangeStatus(order.status, "CANCELLED") ||
            canChangeStatus(order.status, "RETURN_REQUESTED")) && (
            <div className="border border-line bg-canvas p-6">
              <h2 className="font-display text-lg font-medium text-ink">
                Order Actions
              </h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {canChangeStatus(order.status, "CANCELLED") && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void act("CANCELLED")}
                    className="border border-danger/40 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-danger transition hover:bg-danger/5 disabled:opacity-50"
                  >
                    Cancel Order
                  </button>
                )}
                {canChangeStatus(order.status, "RETURN_REQUESTED") && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void act("RETURN_REQUESTED")}
                    className="border border-ink px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition hover:bg-ink hover:text-white disabled:opacity-50"
                  >
                    Request Return
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border border-line bg-canvas p-6 lg:p-8">
        <h2 className="font-display text-xl font-medium text-ink">
          Order Timeline
        </h2>
        <ol className="mt-6 space-y-6">
          {order.statusHistory.map((entry, idx) => (
            <li key={idx} className="relative flex gap-5">
              <span className="relative flex flex-col items-center">
                <span
                  className={`mt-1 h-2.5 w-2.5 rounded-full ${
                    idx === 0 ? "bg-gold" : "bg-brand"
                  }`}
                />
                {idx < order.statusHistory.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-3.5 h-full w-px bg-line"
                  />
                )}
              </span>
              <div className="pb-1">
                <p className="text-sm font-medium text-ink">
                  {humanize(entry.status)}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {new Date(entry.updatedAt).toLocaleString("en-IN")}
                </p>
                {entry.note && (
                  <p className="mt-1.5 text-sm leading-6 text-muted">
                    {entry.note}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
