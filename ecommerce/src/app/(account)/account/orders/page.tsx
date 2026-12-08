"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
import { canChangeStatus } from "@/lib/order-status";

interface OrderItemDTO {
  productId: string;
  name: string;
  slug?: string;
  price: number;
  quantity: number;
  variant: string;
}

interface OrderDTO {
  _id: string;
  orderNumber: string;
  items: OrderItemDTO[];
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
  shippingCost: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  trackingNumber?: string;
  createdAt: string;
}

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setError("Unable to load your orders.");
        return;
      }
      const data = (await res.json()) as { orders?: OrderDTO[] };
      setOrders(data.orders ?? []);
    } catch {
      setError("Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/orders", { credentials: "include", cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setError("Unable to load your orders.");
          return;
        }
        const data = (await res.json()) as { orders?: OrderDTO[] };
        if (active) setOrders(data.orders ?? []);
      })
      .catch(() => {
        if (active) setError("Unable to load your orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStatusAction = async (
    orderId: string,
    status: "CANCELLED" | "RETURN_REQUESTED"
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadOrders();
    }
  };

  return (
    <section>
      <p className="eyebrow">Purchase History</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">
        My Orders
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
        Track order progress, review items, or manage eligible cancellations and
        returns.
      </p>

      {error && (
        <div className="mt-8 border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 space-y-5">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse border border-line bg-line/40" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No orders yet"
          description="Once you place an order it will appear here, with live updates on its progress."
          actionLabel="Start Shopping"
          actionHref="/products"
        />
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((order) => (
            <article key={order._id} className="border border-line bg-canvas">
              <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                    Order #{order.orderNumber}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <span className="font-display text-xl font-medium text-ink">
                  ₹{order.total.toLocaleString("en-IN")}
                </span>
              </header>

              <div className="px-5 py-5 sm:px-6">
                <p className="text-xs text-muted">
                  Placed on{" "}
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  • {order.paymentMethod} ({order.paymentStatus})
                </p>

                <ul className="mt-4 divide-y divide-line">
                  {order.items.map((item, idx) => (
                    <li
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <span className="text-ink">
                        {item.name}
                        <span className="text-muted">
                          {" "}
                          · {item.variant} × {item.quantity}
                        </span>
                      </span>
                      <span className="shrink-0 font-medium text-ink">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4 sm:px-6">
                <p className="text-xs leading-6 text-muted">
                  Ship to: {order.shippingAddress.fullName},{" "}
                  {order.shippingAddress.addressLine},{" "}
                  {order.shippingAddress.city} -{" "}
                  {order.shippingAddress.postalCode}
                  {order.trackingNumber && (
                    <span className="mt-1 block font-medium text-ink">
                      Tracking: {order.trackingNumber}
                    </span>
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  {canChangeStatus(order.status, "CANCELLED") && (
                    <button
                      type="button"
                      onClick={() =>
                        void handleStatusAction(order._id, "CANCELLED")
                      }
                      className="border border-danger/40 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-danger transition hover:bg-danger/5"
                    >
                      Cancel
                    </button>
                  )}
                  {canChangeStatus(order.status, "RETURN_REQUESTED") && (
                    <button
                      type="button"
                      onClick={() =>
                        void handleStatusAction(order._id, "RETURN_REQUESTED")
                      }
                      className="border border-line-strong px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition hover:border-ink"
                    >
                      Request Return
                    </button>
                  )}
                  <Link
                    href={`/orders/${order._id}`}
                    className="border border-ink px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:bg-ink hover:text-white"
                  >
                    View Details
                  </Link>
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
