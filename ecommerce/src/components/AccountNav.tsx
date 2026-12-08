"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { label: "Dashboard", href: "/account" },
  { label: "Profile & Addresses", href: "/account/profile" },
  { label: "My Orders", href: "/orders" },
  { label: "Wishlist", href: "/account/wishlist" },
] as const;

export default function AccountNav() {
  const pathname = usePathname();

  const isActive = (href: string): boolean => {
    if (href === "/account") return pathname === "/account";
    if (href === "/orders") {
      return (
        pathname.startsWith("/orders") || pathname.startsWith("/account/orders")
      );
    }
    return pathname.startsWith(href);
  };

  return (
    <nav aria-label="Account">
      <p className="eyebrow hidden lg:block">My Account</p>
      <ul className="mt-0 flex gap-1 overflow-x-auto pb-1 lg:mt-5 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
        {LINKS.map((link) => {
          const active = isActive(link.href);
          return (
            <li key={link.href} className="shrink-0">
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 whitespace-nowrap px-3 py-2.5 text-sm transition ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                <span
                  aria-hidden
                  className={`h-1.5 w-1.5 shrink-0 ${
                    active
                      ? "bg-gold"
                      : "bg-line-strong transition group-hover:bg-muted"
                  }`}
                />
                <span className={active ? "font-medium" : undefined}>
                  {link.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
