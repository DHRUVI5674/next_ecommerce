"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  checkoutSchema,
  type CheckoutInput,
} from "@/lib/validations/checkout.schema";
import { useCartStore } from "@/lib/stores/cart.store";
import { useAuthStore } from "@/lib/stores/auth.store";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/cart-pricing";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";

interface SavedAddress {
  _id: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

interface PlacedOrder {
  _id: string;
  orderNumber: string;
  total: number;
  status: string;
  paymentMethod: string;
}

const labelClass =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted";
const inputClass =
  "w-full border border-line bg-canvas px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand";

export default function CheckoutPage() {
  const router = useRouter();
  const { user, initialized, fetchUser } = useAuthStore();
  const { items, clearCart } = useCartStore();

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("new");
  const [saveNewAddress, setSaveNewAddress] = useState(true);
  const [serverError, setServerError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  const [idempotencyKey, setIdempotencyKey] = useState<string>("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema) as never,
    defaultValues: {
      fullName: "",
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
    },
  });

  useEffect(() => {
    if (!initialized) {
      void fetchUser();
    }
  }, [initialized, fetchUser]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/account/addresses", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { addresses?: SavedAddress[] } | null) => {
        if (data?.addresses && data.addresses.length > 0) {
          setSavedAddresses(data.addresses);
          const def =
            data.addresses.find((a) => a.isDefault) || data.addresses[0];
          setSelectedAddressId(def._id);
          reset({
            fullName: def.fullName,
            phone: def.phone,
            addressLine: def.addressLine,
            city: def.city,
            state: def.state,
            pincode: def.postalCode,
            country: def.country || "India",
          });
        }
      })
      .catch(() => undefined);
  }, [user, reset]);

  const handleSelectAddress = (id: string) => {
    setSelectedAddressId(id);
    if (id === "new") {
      reset({
        fullName: user?.name || "",
        phone: user?.phone || "",
        addressLine: "",
        city: "",
        state: "",
        pincode: "",
        country: "India",
      });
      return;
    }
    const found = savedAddresses.find((a) => a._id === id);
    if (found) {
      reset({
        fullName: found.fullName,
        phone: found.phone,
        addressLine: found.addressLine,
        city: found.city,
        state: found.state,
        pincode: found.postalCode,
        country: found.country || "India",
      });
    }
  };

  const totals = calculateCartTotals(
    items.map((item) => ({ price: item.price, quantity: item.quantity }))
  );

  const onSubmit = async (values: CheckoutInput) => {
    setServerError("");

    if (items.length === 0) {
      setServerError("Your cart is empty.");
      return;
    }

    try {
      if (selectedAddressId === "new" && saveNewAddress) {
        await fetch("/api/account/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ ...values, isDefault: savedAddresses.length === 0 }),
        }).catch(() => undefined);
      }

      const orderKey = idempotencyKey || `order-${crypto.randomUUID()}`;
      if (!idempotencyKey) {
        setIdempotencyKey(orderKey);
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          shippingAddress: values,
          items: items.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
          paymentMethod: "COD",
          idempotencyKey: orderKey,
        }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
        order?: PlacedOrder;
      };

      if (!res.ok || !data.order) {
        setServerError(data.message || "Unable to place order.");
        return;
      }

      clearCart();
      setPlacedOrder(data.order);
      router.push(`/orders/${data.order._id}/success`);
    } catch {
      setServerError("Something went wrong while placing your order.");
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p className="eyebrow">Order Confirmed</p>
        <h1 className="mt-4 font-display text-4xl font-medium tracking-tight">
          Thank you for shopping with AVORA.
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Order Number{" "}
          <span className="font-semibold text-ink">
            {placedOrder.orderNumber}
          </span>{" "}
          · Payment: Cash on Delivery · Total ₹
          {placedOrder.total.toLocaleString("en-IN")}
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/orders"
            className="bg-brand px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
          >
            View My Orders
          </Link>
          <Link
            href="/products"
            className="border border-line px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition hover:border-ink"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (initialized && !user) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <p className="eyebrow">Secure Checkout</p>
        <h1 className="mt-4 font-display text-4xl font-medium tracking-tight">
          Sign in to complete checkout
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Your shopping bag is preserved. Sign in to place your order and track
          delivery.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/login?next=/checkout"
            className="bg-brand px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="border border-line px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition hover:border-ink"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <EmptyState
          title="Your bag is empty"
          description="Add items to your bag before checking out."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shopping Bag", href: "/cart" },
          { label: "Checkout" },
        ]}
      />

      <div className="mt-6 border-b border-line pb-7">
        <p className="eyebrow">Secure Checkout</p>
        <h1 className="mt-3 font-display text-4xl font-medium tracking-tight md:text-5xl">
          Delivery &amp; Payment
        </h1>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mt-6 border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {serverError}
        </div>
      )}

      <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-8 lg:col-span-8"
        >
          {savedAddresses.length > 0 && (
            <section className="border border-line bg-surface p-6 md:p-7">
              <h2 className="font-display text-lg font-medium text-ink">
                Saved Addresses
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => handleSelectAddress(addr._id)}
                    className={`border p-4 text-left text-xs transition ${
                      selectedAddressId === addr._id
                        ? "border-brand bg-canvas"
                        : "border-line bg-canvas/60 hover:border-brand"
                    }`}
                  >
                    <p className="font-semibold text-ink">{addr.fullName}</p>
                    <p className="mt-1 text-muted">{addr.addressLine}</p>
                    <p className="text-muted">
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                    <p className="mt-1 text-muted">{addr.phone}</p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleSelectAddress("new")}
                  className={`flex items-center justify-center border border-dashed p-4 text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
                    selectedAddressId === "new"
                      ? "border-brand text-ink"
                      : "border-line-strong text-muted hover:border-brand hover:text-ink"
                  }`}
                >
                  + Use a New Address
                </button>
              </div>
            </section>
          )}

          <section className="border border-line bg-canvas p-6 md:p-8">
            <h2 className="font-display text-xl font-medium text-ink">
              Shipping Address
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className={labelClass}>
                  Full Name
                </label>
                <input
                  id="fullName"
                  {...register("fullName")}
                  className={inputClass}
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className={labelClass}>
                  Phone Number
                </label>
                <input
                  id="phone"
                  {...register("phone")}
                  placeholder="10-digit Indian mobile"
                  className={inputClass}
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="addressLine" className={labelClass}>
                  Address Line
                </label>
                <input
                  id="addressLine"
                  {...register("addressLine")}
                  className={inputClass}
                />
                {errors.addressLine && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.addressLine.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="city" className={labelClass}>
                  City
                </label>
                <input id="city" {...register("city")} className={inputClass} />
                {errors.city && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.city.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="state" className={labelClass}>
                  State
                </label>
                <input
                  id="state"
                  {...register("state")}
                  className={inputClass}
                />
                {errors.state && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.state.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pincode" className={labelClass}>
                  Pincode
                </label>
                <input
                  id="pincode"
                  {...register("pincode")}
                  placeholder="6-digit pincode"
                  className={inputClass}
                />
                {errors.pincode && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.pincode.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="country" className={labelClass}>
                  Country
                </label>
                <input
                  id="country"
                  {...register("country")}
                  className={inputClass}
                />
              </div>
            </div>

            {selectedAddressId === "new" && (
              <label className="mt-6 inline-flex cursor-pointer items-center gap-2.5 text-xs text-muted">
                <input
                  type="checkbox"
                  checked={saveNewAddress}
                  onChange={(e) => setSaveNewAddress(e.target.checked)}
                  className="h-4 w-4 accent-brand"
                />
                Save this address to my account
              </label>
            )}
          </section>

          <section className="border border-line bg-canvas p-6 md:p-8">
            <h2 className="font-display text-xl font-medium text-ink">
              Payment Method
            </h2>
            <div className="mt-5 flex items-start gap-3 border border-brand bg-surface p-4">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-brand">
                <span className="h-2 w-2 rounded-full bg-brand" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  Cash on Delivery (COD)
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Pay securely in cash or UPI upon delivery.
                </p>
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-brand px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft disabled:opacity-60"
          >
            {isSubmitting ? "Placing Order…" : "Place Order (COD)"}
          </button>
        </form>

        <aside className="lg:col-span-4">
          <div className="border border-line bg-surface p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-medium text-ink">
              Order Summary
            </h2>

            <ul className="mt-5 divide-y divide-line border-y border-line">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.variant} × {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-ink">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </li>
              ))}
            </ul>

            {totals.freeShippingRemaining > 0 && (
              <p className="mt-4 border border-line bg-canvas px-3 py-2 text-xs leading-5 text-muted">
                Add ₹{totals.freeShippingRemaining.toLocaleString("en-IN")} more
                to unlock complimentary shipping (orders ₹
                {FREE_SHIPPING_THRESHOLD.toLocaleString("en-IN")}+).
              </p>
            )}

            <div className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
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
                  Total
                </span>
                <span className="font-display text-2xl font-semibold text-ink">
                  ₹{totals.total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
