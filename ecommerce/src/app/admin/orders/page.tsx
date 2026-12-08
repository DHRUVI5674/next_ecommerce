"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { allowedTransitions, ORDER_STATUSES } from "@/lib/order-status";
import StatusBadge from "@/components/admin/StatusBadge";

interface AdminOrderDTO {
  _id: string;
  orderNumber: string;
  total: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  trackingNumber?: string;
  createdAt: string;
  user?: { name?: string; email?: string };
}

const selectClass =
  "border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    const query = new URLSearchParams();
    if (statusFilter) query.set("status", statusFilter);
    if (search.trim()) query.set("search", search.trim());

    try {
      const res = await fetch(`/api/admin/orders?${query.toString()}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setError("Unable to load orders.");
        return;
      }
      const data = (await res.json()) as { orders?: AdminOrderDTO[] };
      setOrders(data.orders ?? []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams();
    if (statusFilter) query.set("status", statusFilter);
    if (search.trim()) query.set("search", search.trim());

    fetch(`/api/admin/orders?${query.toString()}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setError("Unable to load orders.");
          return;
        }
        const data = (await res.json()) as { orders?: AdminOrderDTO[] };
        if (active) setOrders(data.orders ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, search]);

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { message?: string };
      setError(data.message || "Unable to update status.");
      return;
    }
    await loadOrders();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Fulfillment</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
          Order Management
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
          Review orders and enforce valid fulfillment status transitions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 border border-line bg-canvas p-4">
        <input
          type="text"
          placeholder="Search by order number…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${selectClass} min-w-[240px] flex-1`}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={selectClass}
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse bg-line/40" />
      ) : orders.length === 0 ? (
        <div className="border border-dashed border-line-strong bg-canvas p-12 text-center text-sm text-muted">
          No orders match your filters.
        </div>
      ) : (
        <div className="overflow-x-auto border border-line bg-canvas">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-[0.16em] text-muted">
                <th className="px-6 py-3 font-semibold">Order #</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
                <th className="px-6 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((order) => {
                const nextOptions = allowedTransitions[order.status] ?? [];
                return (
                  <tr key={order._id} className="hover:bg-surface/60">
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="font-medium text-ink transition hover:text-gold"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-ink">
                        {order.user?.name || "Customer"}
                      </p>
                      <p className="text-xs text-muted">
                        {order.user?.email || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-muted">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-ink">{order.paymentMethod}</p>
                      <p className="text-xs text-muted">
                        {order.paymentStatus}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-ink tabular-nums">
                      ₹{order.total.toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center justify-end gap-3">
                        {nextOptions.length > 0 && (
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value) {
                                void handleStatusChange(
                                  order._id,
                                  e.target.value
                                );
                              }
                            }}
                            className="border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink outline-none focus:border-brand"
                          >
                            <option value="" disabled>
                              Transition to…
                            </option>
                            {nextOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt.replace(/_/g, " ")}
                              </option>
                            ))}
                          </select>
                        )}
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-xs font-semibold uppercase tracking-[0.12em] text-ink transition hover:text-gold"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
