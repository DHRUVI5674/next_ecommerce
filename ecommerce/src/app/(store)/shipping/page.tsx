import Link from "next/link";

export default function ShippingPage() {
  return (
    <div className="bg-canvas text-ink">
      {/* Page header */}
      <section className="border-b border-line px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow">Customer Care</p>
          <h1 className="mt-6 font-display text-4xl font-medium tracking-tight text-ink md:text-6xl">
            Shipping &amp; Returns
          </h1>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-2xl px-6 py-20 md:py-28">
        <div className="space-y-12">
          <article>
            <h2 className="font-display text-xl font-medium text-ink">
              Shipping
            </h2>
            <p className="mt-4 text-sm leading-8 text-muted">
              Orders above ₹999 qualify for complimentary standard shipping
              across India. Orders under ₹999 carry a flat ₹99 shipping fee.
            </p>
          </article>

          <article className="border-t border-line pt-12">
            <h2 className="font-display text-xl font-medium text-ink">
              Payment &amp; Cancellation
            </h2>
            <p className="mt-4 text-sm leading-8 text-muted">
              Cash on Delivery (COD) is available on all eligible orders. Orders
              can be cancelled from your account dashboard prior to shipment.
            </p>
          </article>

          <article className="border-t border-line pt-12">
            <h2 className="font-display text-xl font-medium text-ink">Returns</h2>
            <p className="mt-4 text-sm leading-8 text-muted">
              Delivered items may be eligible for return within 7 days of
              delivery through your{" "}
              <Link
                href="/account/orders"
                className="font-semibold text-ink underline underline-offset-4 transition hover:text-gold"
              >
                My Orders
              </Link>{" "}
              page.
            </p>
          </article>
        </div>

        <div className="mt-16 border-t border-line pt-8">
          <p className="text-sm leading-7 text-muted">
            Still have a question about shipping or returns?{" "}
            <Link
              href="/contact"
              className="font-semibold text-ink underline underline-offset-4 transition hover:text-gold"
            >
              Contact AVORA Support
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
