"use client";

import { useEffect } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useCartStore } from "@/lib/stores/cart.store";
import { calculateCartTotals } from "@/lib/cart-pricing";

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export default function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    syncWithServer,
  } = useCartStore();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const totals = calculateCartTotals(
    items.map((item) => ({ price: item.price, quantity: item.quantity }))
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleIncrease = (productId: string, variant: string) => {
    increaseQuantity(productId, variant);
    void syncWithServer();
  };

  const handleDecrease = (productId: string, variant: string) => {
    decreaseQuantity(productId, variant);
    void syncWithServer();
  };

  const handleRemove = (productId: string, variant: string) => {
    removeItem(productId, variant);
    void syncWithServer();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="animate-fade-in absolute inset-0 bg-brand/50 backdrop-blur-[2px]"
        aria-hidden
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        className="animate-fade-in relative flex h-full w-full max-w-md flex-col bg-canvas text-ink shadow-[-30px_0_60px_-30px_rgba(23,42,58,0.55)]"
      >
        {/* Navy header */}
        <header className="flex items-start justify-between gap-4 bg-brand px-6 py-5 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-soft">
              Your Bag
            </p>
            <h2 className="mt-1 font-display text-xl font-medium text-white">
              Shopping Bag
              {itemCount > 0 && (
                <span className="ml-2 align-middle font-sans text-xs font-medium text-white/60">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="-mr-1 mt-0.5 p-2 text-white/70 transition hover:text-white"
          >
            <CloseIcon />
          </button>
        </header>

        <div className="scrollbar-slim flex-1 overflow-y-auto px-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-surface">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6 text-gold"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M6 8h12l-1 12H7L6 8Z" strokeLinejoin="round" />
                  <path d="M9 8a3 3 0 0 1 6 0" strokeLinecap="round" />
                </svg>
              </span>
              <p className="mt-5 font-display text-lg font-medium text-ink">
                Your bag is empty
              </p>
              <p className="mt-2 max-w-xs text-sm leading-6 text-muted">
                Explore our considered essentials and add something you love.
              </p>
              <Link
                href="/products"
                onClick={closeDrawer}
                className="mt-6 bg-brand px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex gap-4 py-5"
                >
                  <Link
                    href={`/products/${item.slug || item.productId}`}
                    onClick={closeDrawer}
                    className="relative h-24 w-20 shrink-0 overflow-hidden border border-line bg-surface-strong"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug || item.productId}`}
                          onClick={closeDrawer}
                          className="line-clamp-1 text-sm font-medium text-ink transition hover:text-gold"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-muted">
                          {item.variant}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold text-ink">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex items-center border border-line">
                        <button
                          type="button"
                          onClick={() =>
                            handleDecrease(item.productId, item.variant)
                          }
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1.5 text-sm text-muted transition hover:text-ink"
                        >
                          −
                        </button>
                        <span className="min-w-7 text-center text-xs font-medium text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleIncrease(item.productId, item.variant)
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label="Increase quantity"
                          className="px-2.5 py-1.5 text-sm text-muted transition hover:text-ink disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleRemove(item.productId, item.variant)
                        }
                        className="text-[11px] uppercase tracking-[0.14em] text-muted underline-offset-4 transition hover:text-danger hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <footer className="border-t border-line bg-surface px-6 py-5">
            {totals.freeShippingRemaining > 0 ? (
              <p className="border border-line bg-canvas px-3 py-2 text-xs text-muted">
                Add{" "}
                <span className="font-semibold text-ink">
                  ₹{totals.freeShippingRemaining.toLocaleString("en-IN")}
                </span>{" "}
                more for complimentary shipping.
              </p>
            ) : (
              <p className="border border-line bg-canvas px-3 py-2 text-xs text-success">
                You&apos;ve unlocked complimentary shipping.
              </p>
            )}

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="text-ink">
                  ₹{totals.subtotal.toLocaleString("en-IN")}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-muted">
                  <span>Discount</span>
                  <span className="text-success">
                    −₹{totals.discount.toLocaleString("en-IN")}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span className="text-ink">
                  {totals.shippingCost === 0
                    ? "Free"
                    : `₹${totals.shippingCost.toLocaleString("en-IN")}`}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <span className="text-sm font-semibold uppercase tracking-[0.14em] text-ink">
                  Total
                </span>
                <span className="font-display text-lg font-semibold text-ink">
                  ₹{totals.total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="border border-line bg-canvas px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:border-ink"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="bg-brand px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-brand-soft"
              >
                Checkout
              </Link>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
