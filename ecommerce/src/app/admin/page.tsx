"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatusBadge from "@/components/admin/StatusBadge";

interface OverviewData {
  stats: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    totalProducts: number;
    totalCustomers: number;
  };
  orders?: {
    total: number;
    pending: number;
    confirmed: number;
    shipped: number;
    delivered: number;
    cancelled: number;
    rejected: number;
    returnRequested: number;
    returned: number;
  };
  revenue?: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    total: number;
  };
  revenueSeries?: { date: string; revenue: number }[];
  lowStockProducts: {
    _id: string;
    name: string;
    stock: number;
    category: string;
    price: number;
  }[];
  recentOrders: {
    _id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    user?: { name?: string; email?: string };
  }[];
  bestSellingProducts: {
    _id: string;
    name: string;
    soldCount: number;
    price: number;
    stock: number;
    category: string;
  }[];
  categoryPerformance: {
    _id: string;
    productCount: number;
    totalSold: number;
  }[];
}

function formatCurrency(value: number): string {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

function StatCard({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`border p-5 ${
        accent ? "border-brand/20 bg-brand/[0.03]" : "border-line bg-canvas"
      }`}
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
        {label}
      </p>
      <p className="mt-3 font-display text-3xl font-medium leading-none text-ink">
        {value}
      </p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function SectionCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="border border-line bg-canvas p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg font-medium text-ink">{title}</h2>
        {action && (
          <Link
            href={action.href}
            className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold transition hover:text-ink"
          >
            {action.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export default function AdminPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/overview", { credentials: "include", cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed");
        return (await res.json()) as OverviewData;
      })
      .then((d) => setData(d))
      .catch(() => setError("Unable to load dashboard metrics."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-4 w-32 animate-pulse bg-line/60" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse bg-line/40" />
          ))}
        </div>
        <div className="h-72 animate-pulse bg-line/40" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="border border-danger/30 bg-danger/5 p-6 text-sm text-danger">
        {error || "Unable to load admin overview."}
      </div>
    );
  }

  const orders = data.orders;
  const revenue = data.revenue;
  const series = data.revenueSeries ?? [];
  const maxSeriesValue = Math.max(1, ...series.map((p) => Math.abs(p.revenue)));

  const maxCategorySold = Math.max(
    1,
    ...data.categoryPerformance.map((c) => c.totalSold)
  );

  const statusBreakdown = [
    { label: "Pending", value: orders?.pending ?? data.stats.pendingOrders },
    { label: "Confirmed / Processing", value: orders?.confirmed ?? 0 },
    { label: "Shipped", value: orders?.shipped ?? 0 },
    { label: "Delivered", value: orders?.delivered ?? 0 },
    { label: "Cancelled", value: orders?.cancelled ?? 0 },
    { label: "Rejected", value: orders?.rejected ?? 0 },
    { label: "Return Requested", value: orders?.returnRequested ?? 0 },
    { label: "Returned", value: orders?.returned ?? 0 },
  ];
  const maxStatus = Math.max(1, ...statusBreakdown.map((s) => s.value));

  return (
    <div className="space-y-8">
      <div className="animate-fade-up">
        <p className="eyebrow">Store Analytics</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">
          Dashboard
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
          A live view of revenue, orders and catalog health across the AVORA
          storefront.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4 animate-fade-up">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(data.stats.totalRevenue)}
          hint="Net of refunds, all time"
          accent
        />
        <StatCard
          label="Total Orders"
          value={String(data.stats.totalOrders)}
          hint={`${orders?.pending ?? data.stats.pendingOrders} awaiting action`}
        />
        <StatCard
          label="Total Products"
          value={String(data.stats.totalProducts)}
          hint="Active catalog items"
        />
        <StatCard
          label="Total Customers"
          value={String(data.stats.totalCustomers)}
          hint="Registered accounts"
        />
      </div>

      {/* Revenue */}
      <SectionCard title="Revenue">
        <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Today", value: revenue?.today ?? 0 },
            { label: "Yesterday", value: revenue?.yesterday ?? 0 },
            { label: "This Week", value: revenue?.thisWeek ?? 0 },
            { label: "Last Week", value: revenue?.lastWeek ?? 0 },
            { label: "This Month", value: revenue?.thisMonth ?? 0 },
            { label: "Total", value: revenue?.total ?? data.stats.totalRevenue },
          ].map((item) => (
            <div key={item.label} className="bg-canvas p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                {item.label}
              </p>
              <p className="mt-2 text-base font-semibold text-ink">
                {formatCurrency(item.value)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Last 14 Days
            </p>
            <p className="text-[11px] text-muted">
              Peak {formatCurrency(maxSeriesValue)}
            </p>
          </div>

          {series.length === 0 ? (
            <p className="mt-6 text-sm text-muted">
              No revenue recorded yet. Revenue appears once orders are delivered.
            </p>
          ) : (
            <>
              <div className="mt-4 flex h-44 items-end gap-1.5 border-b border-line">
                {series.map((point) => {
                  const height =
                    (Math.abs(point.revenue) / maxSeriesValue) * 100;
                  return (
                    <div
                      key={point.date}
                      className="group flex flex-1 flex-col items-center justify-end"
                      title={`${point.date}: ${formatCurrency(point.revenue)}`}
                    >
                      <div
                        className={`w-full transition-colors ${
                          point.revenue < 0
                            ? "bg-danger/50 group-hover:bg-danger"
                            : "bg-brand group-hover:bg-gold"
                        }`}
                        style={{ height: `${Math.max(2, height)}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex justify-between text-[10px] uppercase tracking-[0.16em] text-muted">
                <span>{series[0]?.date ?? ""}</span>
                <span>{series[series.length - 1]?.date ?? ""}</span>
              </div>
            </>
          )}
        </div>
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Order status summary */}
        <SectionCard
          title="Order Status"
          action={{ href: "/admin/orders", label: "All Orders →" }}
        >
          <div className="mt-5 space-y-4">
            {statusBreakdown.map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{row.label}</span>
                  <span className="tabular-nums text-muted">{row.value}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-surface">
                  <div
                    className="h-full bg-brand"
                    style={{
                      width: `${(row.value / maxStatus) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Category performance */}
        <SectionCard title="Category Performance">
          <div className="mt-5 space-y-4">
            {data.categoryPerformance.length === 0 ? (
              <p className="text-sm text-muted">No category data yet.</p>
            ) : (
              data.categoryPerformance.map((cat) => (
                <div key={cat._id}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">
                      {cat._id}{" "}
                      <span className="text-muted">({cat.productCount})</span>
                    </span>
                    <span className="tabular-nums text-muted">
                      {cat.totalSold} sold
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-surface">
                    <div
                      className="h-full bg-gold"
                      style={{
                        width: `${Math.max(
                          5,
                          (cat.totalSold / maxCategorySold) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Best selling */}
        <SectionCard title="Top Selling Products">
          {data.bestSellingProducts.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No sales data yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[10px] uppercase tracking-[0.16em] text-muted">
                    <th className="pb-3 font-semibold">Product</th>
                    <th className="pb-3 text-right font-semibold">Sold</th>
                    <th className="pb-3 text-right font-semibold">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.bestSellingProducts.map((p) => (
                    <tr key={p._id}>
                      <td className="py-3">
                        <p className="font-medium text-ink">{p.name}</p>
                        <p className="text-xs text-muted">{p.category}</p>
                      </td>
                      <td className="py-3 text-right tabular-nums text-ink">
                        {p.soldCount}
                      </td>
                      <td className="py-3 text-right tabular-nums text-muted">
                        {p.stock}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        {/* Low stock */}
        <SectionCard
          title="Low Stock Alerts"
          action={{ href: "/admin/products", label: "Manage →" }}
        >
          <div className="mt-4 space-y-1 text-sm">
            {data.lowStockProducts.length === 0 ? (
              <p className="text-muted">All products are well stocked.</p>
            ) : (
              data.lowStockProducts.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between border-b border-line py-2.5 last:border-none"
                >
                  <span className="text-ink">{p.name}</span>
                  <span className="font-semibold text-danger tabular-nums">
                    {p.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </SectionCard>

        {/* Recent orders */}
        <SectionCard
          title="Recent Orders"
          action={{ href: "/admin/orders", label: "All Orders →" }}
        >
          {data.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No orders placed yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {data.recentOrders.map((order) => (
                <li
                  key={order._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="block truncate text-sm font-medium text-ink hover:text-gold"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="truncate text-xs text-muted">
                      {order.user?.name || order.user?.email || "Customer"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-sm font-semibold text-ink tabular-nums">
                      ₹{order.total.toLocaleString("en-IN")}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
