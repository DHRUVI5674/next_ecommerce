"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import CartDrawer from "@/components/CartDrawer";
import type { CategorySummary } from "@/types/product";

interface NavbarProps {
  categories?: CategorySummary[];
}

/** Configurable announcement messages shown in the slim top bar. */
const ANNOUNCEMENTS = [
  "Complimentary shipping on all orders over ₹999",
  "New season essentials have just landed",
  "Cash on Delivery available across India",
];

const PRIMARY_LINKS = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/products" },
  { name: "Categories", href: "/categories", mega: true },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

function Icon({
  name,
  className = "h-[18px] w-[18px]",
}: {
  name: "search" | "user" | "heart" | "bag" | "menu" | "close" | "chevron";
  className?: string;
}) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (name) {
    case "search":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.2-3.2" />
        </svg>
      );
    case "user":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden {...common}>
          <circle cx="12" cy="8" r="3.6" />
          <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden {...common}>
          <path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20Z" />
        </svg>
      );
    case "bag":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden {...common}>
          <path d="M6 8h12l-1 12H7L6 8Z" />
          <path d="M9 8a3 3 0 0 1 6 0" />
        </svg>
      );
    case "menu":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden {...common}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      );
    case "close":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden {...common}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      );
    case "chevron":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
  }
}

export default function Navbar({ categories = [] }: NavbarProps) {
  const router = useRouter();
  const { user, initialized, fetchUser, logout } = useAuthStore();
  const cartItems = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const wishlistCount = useWishlistStore((s) => s.productIds.length);

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [announcementIndex, setAnnouncementIndex] = useState(0);

  useEffect(() => {
    if (!initialized) {
      void fetchUser();
    }
  }, [initialized, fetchUser]);

  // Rotate announcement messages.
  useEffect(() => {
    const id = window.setInterval(() => {
      setAnnouncementIndex((i) => (i + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  // Lock body scroll while an overlay is open.
  useEffect(() => {
    const locked = mobileOpen || searchOpen;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, searchOpen]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(
      trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products"
    );
  };

  const handleLogout = async () => {
    setAccountOpen(false);
    setMobileOpen(false);
    await logout();
    router.push("/");
    router.refresh();
  };

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-brand text-white">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-center px-4">
          <p
            key={announcementIndex}
            className="animate-fade-in text-center text-[11px] font-medium uppercase tracking-[0.22em] text-white/85"
          >
            {ANNOUNCEMENTS[announcementIndex]}
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="-ml-1 p-2 text-ink lg:hidden"
          >
            <Icon name="menu" className="h-5 w-5" />
          </button>

          {/* Logo */}
          <Link
            href="/"
            className="shrink-0 font-display text-[26px] font-semibold leading-none tracking-[0.14em] text-ink"
          >
            AVORA<span className="text-gold">.</span>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-8 lg:flex">
            {PRIMARY_LINKS.map((link) =>
              link.mega ? (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => setMegaOpen(true)}
                  onMouseLeave={() => setMegaOpen(false)}
                >
                  <Link
                    href={link.href}
                    className="flex items-center gap-1 py-6 text-[13px] font-medium tracking-wide text-ink/80 transition hover:text-ink"
                    aria-expanded={megaOpen}
                  >
                    {link.name}
                    <Icon name="chevron" className="h-3.5 w-3.5" />
                  </Link>

                  {megaOpen && categories.length > 0 && (
                    <div className="absolute left-1/2 top-full w-[min(60rem,90vw)] -translate-x-1/2 border border-line bg-canvas p-8 shadow-[0_30px_60px_-30px_rgba(23,42,58,0.35)] animate-fade-in">
                      <div className="grid grid-cols-2 gap-x-10 gap-y-7 lg:grid-cols-4">
                        {categories.map((cat) => (
                          <div key={cat.slug}>
                            <Link
                              href={`/categories/${cat.slug}`}
                              className="font-display text-base font-semibold text-ink hover:text-gold"
                            >
                              {cat.category}
                            </Link>
                            <ul className="mt-3 space-y-2">
                              {cat.subCategories.slice(0, 5).map((sub) => (
                                <li key={sub.slug}>
                                  <Link
                                    href={`/categories/${cat.slug}/${sub.slug}`}
                                    className="text-[13px] text-muted transition hover:text-ink"
                                  >
                                    {sub.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="mt-7 border-t border-line pt-4">
                        <Link
                          href="/products"
                          className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold hover:underline"
                        >
                          Shop all products
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="py-6 text-[13px] font-medium tracking-wide text-ink/80 transition hover:text-ink"
                >
                  {link.name}
                </Link>
              )
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              aria-expanded={searchOpen}
              className="p-2 text-ink transition hover:text-gold"
            >
              <Icon name="search" />
            </button>

            {/* Account */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-label="Account"
                aria-expanded={accountOpen}
                className="p-2 text-ink transition hover:text-gold"
              >
                <Icon name="user" />
              </button>
              {accountOpen && (
                <div
                  className="absolute right-0 top-full mt-2 w-56 border border-line bg-canvas p-2 shadow-[0_30px_60px_-30px_rgba(23,42,58,0.35)] animate-fade-in"
                  onMouseLeave={() => setAccountOpen(false)}
                >
                  {user ? (
                    <>
                      <div className="border-b border-line px-3 py-2">
                        <p className="truncate text-sm font-medium text-ink">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        href="/account"
                        onClick={() => setAccountOpen(false)}
                        className="block px-3 py-2 text-sm text-ink/80 hover:bg-surface hover:text-ink"
                      >
                        My Account
                      </Link>
                      <Link
                        href="/orders"
                        onClick={() => setAccountOpen(false)}
                        className="block px-3 py-2 text-sm text-ink/80 hover:bg-surface hover:text-ink"
                      >
                        My Orders
                      </Link>
                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setAccountOpen(false)}
                          className="block px-3 py-2 text-sm font-medium text-gold hover:bg-surface"
                        >
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="block w-full px-3 py-2 text-left text-sm text-danger hover:bg-surface"
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setAccountOpen(false)}
                        className="block px-3 py-2 text-sm text-ink/80 hover:bg-surface hover:text-ink"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setAccountOpen(false)}
                        className="block px-3 py-2 text-sm text-ink/80 hover:bg-surface hover:text-ink"
                      >
                        Create Account
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 text-ink transition hover:text-gold"
            >
              <Icon name="heart" />
              {wishlistCount > 0 && (
                <span className="absolute -right-0.5 top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold leading-none text-white">
                  {wishlistCount > 9 ? "9+" : wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Shopping bag"
              className="relative p-2 text-ink transition hover:text-gold"
            >
              <Icon name="bag" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold leading-none text-white">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search overlay */}
        {searchOpen && (
          <div className="border-t border-line bg-canvas animate-fade-in">
            <div className="mx-auto max-w-7xl px-4 py-5 md:px-6">
              <form onSubmit={submitSearch} className="flex items-center gap-3">
                <Icon name="search" className="h-5 w-5 text-muted" />
                <input
                  autoFocus
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search for products, brands and more…"
                  aria-label="Search products"
                  className="w-full bg-transparent text-base text-ink outline-none placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1 text-muted hover:text-ink"
                >
                  <Icon name="close" />
                </button>
              </form>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Headphones", "Lighting", "Linen", "Sneakers"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(`/products?search=${encodeURIComponent(term)}`);
                    }}
                    className="border border-line px-3 py-1 text-xs text-muted transition hover:border-ink hover:text-ink"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-brand/40 backdrop-blur-[1px]"
          />
          <div className="absolute left-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-canvas shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <span className="font-display text-xl font-semibold tracking-[0.12em]">
                AVORA<span className="text-gold">.</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-1 text-ink"
              >
                <Icon name="close" />
              </button>
            </div>

            <nav className="scrollbar-slim flex-1 overflow-y-auto px-5 py-6">
              <ul className="space-y-1">
                {PRIMARY_LINKS.filter((l) => !l.mega).map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="block py-3 font-display text-xl text-ink"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-line pt-6">
                <p className="eyebrow">Shop by category</p>
                <ul className="mt-4 space-y-4">
                  {(categories.length > 0
                    ? categories
                    : [{ category: "All Products", slug: "", subCategories: [] } as unknown as CategorySummary]
                  ).map((cat) => (
                    <li key={cat.slug || "all"}>
                      <Link
                        href={cat.slug ? `/categories/${cat.slug}` : "/products"}
                        onClick={() => setMobileOpen(false)}
                        className="text-[15px] font-medium text-ink"
                      >
                        {cat.category}
                      </Link>
                      {cat.subCategories.length > 0 && (
                        <ul className="mt-2 space-y-2 border-l border-line pl-4">
                          {cat.subCategories.slice(0, 4).map((sub) => (
                            <li key={sub.slug}>
                              <Link
                                href={`/categories/${cat.slug}/${sub.slug}`}
                                onClick={() => setMobileOpen(false)}
                                className="text-sm text-muted"
                              >
                                {sub.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </nav>

            <div className="border-t border-line px-5 py-5">
              {user ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted">
                    Signed in as{" "}
                    <span className="font-medium text-ink">{user.name}</span>
                  </p>
                  <div className="flex gap-3">
                    <Link
                      href="/account"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 border border-line px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-ink"
                    >
                      Account
                    </Link>
                    {user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex-1 bg-brand px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-white"
                      >
                        Admin
                      </Link>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full border border-line px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-danger"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block bg-brand px-4 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.18em] text-white"
                >
                  Sign In / Create Account
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <CartDrawer />
    </>
  );
}
