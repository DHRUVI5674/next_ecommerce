"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import type { ProductDTO } from "@/types/product";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const productId = params?.id;

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!productId) return;

    fetch(`/api/admin/products/${productId}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setError("Unable to load this product.");
          return;
        }
        const data = (await res.json()) as { product?: ProductDTO };
        if (active) setProduct(data.product ?? null);
      })
      .catch(() => {
        if (active) setError("Unable to load this product.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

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
          Edit Product
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
          Update product details, pricing, inventory and storefront visibility.
        </p>
      </div>

      {loading ? (
        <div className="h-96 animate-pulse border border-line bg-line/30" />
      ) : error || !product ? (
        <div className="border border-danger/30 bg-danger/5 p-6 text-sm text-danger">
          {error || "Product not found."}
        </div>
      ) : (
        <ProductForm mode="edit" product={product} />
      )}
    </div>
  );
}
