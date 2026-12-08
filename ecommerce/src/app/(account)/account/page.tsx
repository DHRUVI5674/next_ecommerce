import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import connectToDatabase from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Order from "@/models/Order";
import User from "@/models/User";
import EmptyState from "@/components/ui/EmptyState";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";

interface RecentOrder {
  _id: unknown;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: Date;
}

const STAT_ICONS: Record<string, React.ReactNode> = {
  orders: <path d="M6 8h12l-1 12H7L6 8Z M9 8a3 3 0 0 1 6 0" />,
  wishlist: (
    <path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20Z" />
  ),
  addresses: <path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10Z M12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />,
};

async function AccountOverviewContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return null;

  await connectToDatabase();
  const [orderCount, recentOrders, userDoc] = await Promise.all([
    Order.countDocuments({ user: user._id }),
    Order.find({ user: user._id })
      .sort({ createdAt: -1 })
      .limit(3)
      .select("orderNumber status total createdAt")
      .lean<RecentOrder[]>(),
    User.findById(user._id)
      .select("addresses wishlist")
      .lean<{ addresses?: unknown[]; wishlist?: unknown[] } | null>(),
  ]);

  const addressCount = userDoc?.addresses?.length ?? 0;
  const wishlistCount = userDoc?.wishlist?.length ?? 0;

  const stats = [
    {
      key: "orders",
      label: "Total Orders",
      value: orderCount,
      href: "/orders",
      cta: "View orders",
    },
    {
      key: "wishlist",
      label: "Saved Items",
      value: wishlistCount,
      href: "/account/wishlist",
      cta: "View wishlist",
    },
    {
      key: "addresses",
      label: "Saved Addresses",
      value: addressCount,
      href: "/account/profile",
      cta: "Manage profile",
    },
  ];

  return (
    <section>
      <p className="eyebrow">Customer Account</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">
        Welcome back, {user.name}
      </h1>
      <p className="mt-2 text-sm text-muted">{user.email}</p>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.key}
            href={stat.href}
            className="group flex flex-col justify-between border border-line bg-surface p-6 transition hover:border-ink lg:p-7"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                  {stat.label}
                </p>
                <p className="mt-4 font-display text-4xl font-medium text-ink">
                  {stat.value}
                </p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center border border-line bg-canvas text-gold">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  {STAT_ICONS[stat.key]}
                </svg>
              </span>
            </div>
            <span className="mt-7 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
              {stat.cta}
              <span
                aria-hidden
                className="transition group-hover:translate-x-0.5"
              >
                →
              </span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-14">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-5">
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            Recent Orders
          </h2>
          {orderCount > 0 && (
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink"
            >
              <span className="border-b border-ink/30 pb-0.5 transition hover:border-gold">
                View all
              </span>
              <span aria-hidden>→</span>
            </Link>
          )}
        </div>

        {recentOrders.length === 0 ? (
          <EmptyState
            className="mt-6"
            title="No orders yet"
            description="When you place your first order it will appear here, along with updates on its progress."
            actionLabel="Start Shopping"
            actionHref="/products"
          />
        ) : (
          <ul className="divide-y divide-line">
            {recentOrders.map((order) => (
              <li key={String(order._id)}>
                <Link
                  href={`/orders/${String(order._id)}`}
                  className="flex flex-wrap items-center justify-between gap-4 px-1 py-5 transition hover:bg-surface"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">
                      #{order.orderNumber}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Placed on{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-5">
                    <OrderStatusBadge status={order.status} />
                    <span className="font-display text-lg font-medium text-ink">
                      ₹{order.total.toLocaleString("en-IN")}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5">
          <div className="h-8 w-64 animate-pulse bg-line/60" />
          <div className="grid gap-5 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 animate-pulse bg-line/60" />
            ))}
          </div>
        </div>
      }
    >
      <AccountOverviewContent />
    </Suspense>
  );
}
