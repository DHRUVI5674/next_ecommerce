"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { allowedTransitions } from "@/lib/order-status";
import StatusBadge from "@/components/admin/StatusBadge";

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
  changedByRole?: string;
  updatedAt: string;
}

interface AdminOrderDetail {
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
  deliveredAt?: string | null;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  user?: { name?: string; email?: string; phone?: string };
}

/** Statuses that need a mandatory reason and a confirmation before applying. */
const REASON_REQUIRED = ["REJECTED", "CANCELLED", "RETURN_REJECTED"];

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = params?.id;

  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [tracking, setTracking] = useState("");

  const load = useCallback(async () => {
    if (!orderId) return;
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setError("Unable to load this order.");
        return;
      }
      const data = (await res.json()) as { order?: AdminOrderDetail };
      setOrder(data.order ?? null);
      setTracking(data.order?.trackingNumber ?? "");
    } catch {
      setError("Unable to load this order.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    let active = true;
    if (!orderId) return;
    fetch(`/api/admin/orders/${orderId}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setError("Unable to load this order.");
          return;
        }
        const data = (await res.json()) as { order?: AdminOrderDetail };
        if (active) {
          setOrder(data.order ?? null);
          setTracking(data.order?.trackingNumber ?? "");
        }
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

  const changeStatus = async (nextStatus: string) => {
    setError("");
    setNotice("");

    let reason: string | undefined;
    if (REASON_REQUIRED.includes(nextStatus)) {
      const confirmed = window.confirm(
        `Change this order to ${nextStatus}? This action restocks inventory and cannot be undone.`
      );
      if (!confirmed) return;
      const input = window.prompt(
        `Provide a reason for ${nextStatus} (required):`
      );
      if (!input || !input.trim()) {
        setError("A reason is required for this action.");
        return;
      }
      reason = input.trim();
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus, note: reason }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setError(data.message || "Unable to update status.");
        return;
      }
      setNotice(`Order updated to ${nextStatus}.`);
      await load();
    } finally {
      setBusy(false);
    }
  };

  const saveTracking = async () => {
    setError("");
    setNotice("");
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ trackingNumber: tracking }),
    });
    if (!res.ok) {
      setError("Unable to save tracking number.");
      return;
    }
    setNotice("Tracking number saved.");
    await load();
  };

  if (loading) {
    return <div className="h-64 animate-pulse bg-line/40" />;
  }

  if (error && !order) {
    return (
      <div className="border border-danger/30 bg-danger/5 p-6 text-sm text-danger">
        {error}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="border border-dashed border-line-strong bg-canvas p-12 text-center text-sm text-muted">
        Order not found.
      </div>
    );
  }

  const nextOptions = allowedTransitions[order.status] ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted transition hover:text-ink"
          >
            ← All Orders
          </Link>
          <p className="eyebrow mt-4">Order Detail</p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
            #{order.orderNumber}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Placed {new Date(order.createdAt).toLocaleString("en-IN")} ·{" "}
            {order.paymentMethod} ({order.paymentStatus})
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {error && (
        <div className="border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
          {error}
        </div>
      )}
      {notice && (
        <div className="border border-success/30 bg-success/5 p-4 text-sm text-success">
          {notice}
        </div>
      )}

      {/* Status actions */}
      <section className="border border-line bg-canvas p-6">
        <h2 className="font-display text-lg font-medium text-ink">
          Update Status
        </h2>
        {nextOptions.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            No further status transitions are available for this order.
          </p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-3">
            {nextOptions.map((status) => (
              <button
                key={status}
                type="button"
                disabled={busy}
                onClick={() => void changeStatus(status)}
                className={`border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition disabled:opacity-50 ${
                  REASON_REQUIRED.includes(status)
                    ? "border-danger/40 text-danger hover:bg-danger/5"
                    : "border-brand text-brand hover:bg-brand hover:text-white"
                }`}
              >
                {status.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-end gap-3 border-t border-line pt-5">
          <div>
            <label
              htmlFor="tracking"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
            >
              Tracking Number
            </label>
            <input
              id="tracking"
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              placeholder="e.g. AVR-TRK-12345"
              className="border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand"
            />
          </div>
          <button
            type="button"
            onClick={() => void saveTracking()}
            className="border border-line px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink transition hover:border-ink"
          >
            Save Tracking
          </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="border border-line bg-canvas p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-medium text-ink">Items</h2>
          <div className="mt-4 divide-y divide-line">
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">{item.name}</p>
                  <p className="text-xs text-muted">
                    {item.variant} × {item.quantity}
                  </p>
                </div>
                <p className="font-semibold text-ink tabular-nums">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="tabular-nums">
                ₹{order.subtotal.toLocaleString("en-IN")}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-muted">
                <span>Discount</span>
                <span className="tabular-nums">
                  −₹{order.discount.toLocaleString("en-IN")}
                </span>
              </div>
            )}
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span className="tabular-nums">
                ₹{order.shippingCost.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
              <span>Total</span>
              <span className="tabular-nums">
                ₹{order.total.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="border border-line bg-canvas p-6">
            <h2 className="font-display text-lg font-medium text-ink">
              Customer
            </h2>
            <div className="mt-3 space-y-1 text-sm text-muted">
              <p className="font-medium text-ink">
                {order.user?.name || "Customer"}
              </p>
              {order.user?.email && <p>{order.user.email}</p>}
              {order.user?.phone && <p>{order.user.phone}</p>}
            </div>
          </div>

          <div className="border border-line bg-canvas p-6">
            <h2 className="font-display text-lg font-medium text-ink">
              Shipping Address
            </h2>
            <div className="mt-3 space-y-1 text-sm text-muted">
              <p className="font-medium text-ink">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} —{" "}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p>{order.shippingAddress.phone}</p>
            </div>
          </div>
        </section>
      </div>

      {/* Timeline */}
      <section className="border border-line bg-canvas p-6">
        <h2 className="font-display text-lg font-medium text-ink">
          Status Timeline
        </h2>
        <ol className="mt-6 space-y-5">
          {order.statusHistory.map((entry, idx) => (
            <li key={idx} className="relative flex gap-4 pl-1">
              <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border border-brand bg-canvas" />
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge status={entry.status} />
                  <span className="text-xs text-muted">
                    {new Date(entry.updatedAt).toLocaleString("en-IN")}
                    {entry.changedByRole ? ` · ${entry.changedByRole}` : ""}
                  </span>
                </div>
                {entry.note && (
                  <p className="mt-1.5 text-xs text-muted">{entry.note}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
