"use client";

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import { useCartStore } from "@/lib/stores/cart.store";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/cart-pricing";

export default function CartPage() {
  const {
    items,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
    syncWithServer,
  } = useCartStore();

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

  const handleClear = () => {
    clearCart();
    void syncWithServer();
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Shopping Bag" }]}
      />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7">
        <div>
          <p className="eyebrow">AVORA Bag</p>
          <h1 className="mt-3 font-display text-4xl font-medium tracking-tight md:text-5xl">
            Shopping Bag
          </h1>
          {items.length > 0 && (
            <p className="mt-2 text-sm text-muted">
              {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
            </p>
          )}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted underline-offset-4 transition hover:text-danger hover:underline"
          >
            Clear Bag
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          className="mt-12"
          title="Your shopping bag is empty"
          description="Add considered essentials from the store to begin — pieces you'll reach for every day."
          actionLabel="Continue Shopping"
          actionHref="/products"
        />
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Line items */}
          <div className="lg:col-span-8">
            <ul className="divide-y divide-line border-y border-line">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex gap-5 py-6"
                >
                  <Link
                    href={`/products/${item.slug || item.productId}`}
                    className="relative h-32 w-24 shrink-0 overflow-hidden border border-line bg-surface-strong sm:h-28"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug || item.productId}`}
                          className="font-display text-lg font-medium text-ink transition hover:text-gold"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted">
                          {item.variant}
                        </p>
                        <p className="mt-2 text-sm text-muted">
                          ₹{item.price.toLocaleString("en-IN")} each
                        </p>
                      </div>
                      <p className="shrink-0 text-right text-base font-semibold text-ink">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="inline-flex items-center border border-line">
                        <button
                          type="button"
                          onClick={() =>
                            handleDecrease(item.productId, item.variant)
                          }
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="px-3.5 py-2 text-sm text-muted transition hover:text-ink"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-sm font-medium text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleIncrease(item.productId, item.variant)
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="px-3.5 py-2 text-sm text-muted transition hover:text-ink disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleRemove(item.productId, item.variant)
                        }
                        className="text-[11px] uppercase tracking-[0.16em] text-muted underline-offset-4 transition hover:text-danger hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:text-gold"
            >
              <span aria-hidden>←</span>
              Continue Shopping
            </Link>
          </div>

          {/* Order summary */}
          <aside className="lg:col-span-4">
            <div className="border border-line bg-surface p-6 lg:sticky lg:top-24">
              <h2 className="font-display text-xl font-medium text-ink">
                Order Summary
              </h2>

              {totals.freeShippingRemaining > 0 ? (
                <p className="mt-4 border border-line bg-canvas px-3 py-2.5 text-xs leading-5 text-muted">
                  Add{" "}
                  <span className="font-semibold text-ink">
                    ₹{totals.freeShippingRemaining.toLocaleString("en-IN")}
                  </span>{" "}
                  more to unlock complimentary shipping (orders ₹
                  {FREE_SHIPPING_THRESHOLD.toLocaleString("en-IN")}+).
                </p>
              ) : (
                <p className="mt-4 border border-line bg-canvas px-3 py-2.5 text-xs leading-5 text-success">
                  You qualify for complimentary standard shipping.
                </p>
              )}

              <div className="mt-6 space-y-3 text-sm">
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
                <div className="flex items-baseline justify-between border-t border-line pt-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                    Estimated Total
                  </span>
                  <span className="font-display text-2xl font-semibold text-ink">
                    ₹{totals.total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 block w-full bg-brand px-6 py-4 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
              >
                Proceed to Checkout
              </Link>
              <p className="mt-3 text-center text-[11px] tracking-wide text-muted">
                Taxes calculated at checkout · Secure payment
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
