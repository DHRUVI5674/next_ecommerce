"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { ProductDTO } from "@/types/product";

export default function AccountWishlistPage() {
  const productIds = useWishlistStore((s) => s.productIds);

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadWishlistProducts() {
      setLoading(true);
      try {
        if (productIds.length === 0) {
          if (active) setProducts([]);
          return;
        }
        const res = await fetch("/api/products?limit=48", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { products?: ProductDTO[] };
        const idSet = new Set(productIds);
        if (active) {
          setProducts((data.products ?? []).filter((p) => idSet.has(p._id)));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadWishlistProducts();
    return () => {
      active = false;
    };
  }, [productIds]);

  return (
    <section>
      <p className="eyebrow">Saved Items</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">
        My Wishlist
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
        The pieces you&apos;ve saved for later — revisit them any time, or add
        them to your bag when you&apos;re ready.
      </p>

      <div className="mt-10">
        {loading ? (
          <ProductGridSkeleton
            count={4}
            columns="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          />
        ) : products.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Save products you love to revisit or move them to your bag later."
            actionLabel="Explore Products"
            actionHref="/products"
          />
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
