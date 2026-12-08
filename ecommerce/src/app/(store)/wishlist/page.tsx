"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartStore } from "@/lib/stores/cart.store";
import { useAuthStore } from "@/lib/stores/auth.store";
import ProductImage from "@/components/ProductImage";
import PriceDisplay from "@/components/ui/PriceDisplay";
import RatingDisplay from "@/components/ui/RatingDisplay";
import EmptyState from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { ProductDTO } from "@/types/product";

export default function WishlistPage() {
  const user = useAuthStore((s) => s.user);
  const { productIds, removeItem } = useWishlistStore();
  const { addItem, openDrawer, syncWithServer } = useCartStore();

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
        const res = await fetch(`/api/products?limit=48`, { cache: "no-store" });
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

  const handleRemove = async (productId: string) => {
    removeItem(productId);
    if (user) {
      await fetch("/api/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId }),
      }).catch(() => undefined);
    }
  };

  const handleMoveToCart = async (product: ProductDTO) => {
    if (product.stock <= 0) return;
    const effectivePrice =
      typeof product.discountPrice === "number" &&
      product.discountPrice > 0 &&
      product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

    addItem({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      price: effectivePrice,
      image: product.images[0] || "/images/placeholder.svg",
      variant:
        product.variants.length > 0
          ? `${product.variants[0].name}: ${product.variants[0].value}`
          : "Default",
      quantity: 1,
      stock: product.stock,
    });

    await handleRemove(product._id);
    if (user) {
      await syncWithServer();
    }
    openDrawer();
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      <p className="eyebrow">Saved Items</p>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-tight text-ink">
        My Wishlist
        <span className="ml-3 text-muted">({productIds.length})</span>
      </h1>

      {loading ? (
        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="flex flex-col">
              <Skeleton className="aspect-[4/5] w-full" />
              <Skeleton className="mt-4 h-4 w-3/4" />
              <Skeleton className="mt-3 h-4 w-1/4" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          className="mt-12"
          title="Your wishlist is empty"
          description="Save products you love to revisit or move them to your bag later."
          actionLabel="Explore Products"
          actionHref="/products"
        />
      ) : (
        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {products.map((product) => {
            const href = `/products/${product.slug || product._id}`;
            return (
              <article key={product._id} className="group flex flex-col">
                <Link
                  href={href}
                  className="relative block aspect-[4/5] w-full overflow-hidden bg-surface"
                >
                  <ProductImage
                    src={product.images[0] || "/images/placeholder.svg"}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </Link>

                <div className="flex flex-1 flex-col pt-4">
                  <RatingDisplay
                    rating={product.rating}
                    numReviews={product.numReviews}
                    className="mb-2"
                  />
                  <Link href={href}>
                    <h2 className="line-clamp-2 text-[15px] font-medium leading-snug text-ink transition group-hover:text-gold">
                      {product.name}
                    </h2>
                  </Link>
                  <PriceDisplay
                    className="mt-2"
                    price={product.price}
                    discountPrice={product.discountPrice}
                  />

                  <div className="mt-auto flex flex-col gap-2 pt-4">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => void handleMoveToCart(product)}
                      className="w-full bg-brand px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted"
                    >
                      {product.stock > 0 ? "Move to Bag" : "Out of Stock"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRemove(product._id)}
                      className="w-full border border-line-strong px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted transition hover:border-ink hover:text-ink"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
