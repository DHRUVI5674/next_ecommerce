"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface AdminHeaderProps {
  user: { name: string; email: string };
  onOpenSidebar: () => void;
}

/** Derives a human section title from the current admin route. */
function resolveTitle(pathname: string): string {
  if (pathname === "/admin") return "Overview";
  if (pathname.startsWith("/admin/products/new")) return "New Product";
  if (/^\/admin\/products\/[^/]+\/edit/.test(pathname)) return "Edit Product";
  if (pathname.startsWith("/admin/products")) return "Products";
  if (/^\/admin\/orders\/[^/]+/.test(pathname)) return "Order Detail";
  if (pathname.startsWith("/admin/orders")) return "Orders";
  if (pathname.startsWith("/admin/users")) return "Customers";
  if (pathname.startsWith("/admin/reviews")) return "Reviews";
  return "Admin";
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminHeader({ user, onOpenSidebar }: AdminHeaderProps) {
  const pathname = usePathname();
  const title = resolveTitle(pathname ?? "");

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 md:px-8 lg:px-10">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
          className="-ml-1 p-2 text-ink lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>

        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
            AVORA Admin
          </p>
          <p className="truncate font-display text-lg font-medium leading-tight text-ink">
            {title}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <Link
            href="/"
            className="hidden border border-line px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:border-brand hover:bg-brand hover:text-white sm:inline-block"
          >
            Storefront
          </Link>

          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold tracking-wide text-white">
              {initials(user.name)}
            </span>
            <div className="hidden text-right leading-tight lg:block">
              <p className="max-w-[160px] truncate text-sm font-medium text-ink">
                {user.name}
              </p>
              <p className="max-w-[160px] truncate text-xs text-muted">
                {user.email}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
