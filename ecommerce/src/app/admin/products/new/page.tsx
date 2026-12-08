"use client";

import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/products"
          className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted transition hover:text-ink"
        >
          ← Back to Products
        </Link>
        <p className="eyebrow mt-4">Catalog</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
          Add New Product
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
          Create a new product and publish it to the AVORA storefront.
        </p>
      </div>

      <ProductForm mode="create" />
    </div>
  );
}
