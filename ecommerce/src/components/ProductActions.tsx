"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/stores/cart.store";
import { useAuthStore } from "@/lib/stores/auth.store";
import WishlistButton from "@/components/WishlistButton";
import type { ProductDTO } from "@/types/product";

interface ProductActionsProps {
  product: ProductDTO;
}

export default function ProductActions({ product }: ProductActionsProps) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const syncWithServer = useCartStore((s) => s.syncWithServer);
  const user = useAuthStore((s) => s.user);

  const defaultVariant =
    product.variants.length > 0
      ? `${product.variants[0].name}: ${product.variants[0].value}`
      : "Default";

  const [selectedVariant, setSelectedVariant] = useState(defaultVariant);
  const [quantity, setQuantity] = useState(1);

  const effectivePrice =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  const isOutOfStock = product.stock <= 0;

  const addCurrentToCart = async (openBag: boolean) => {
    if (isOutOfStock) return;

    addItem({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      price: effectivePrice,
      image: product.images[0] || "/images/placeholder.svg",
      variant: selectedVariant,
      quantity,
      stock: product.stock,
    });

    if (user) {
      await syncWithServer();
    }

    if (openBag) {
      openDrawer();
    }
  };

  const handleBuyNow = async () => {
    if (isOutOfStock) return;
    await addCurrentToCart(false);
    router.push("/checkout");
  };

  return (
    <div className="mt-8 space-y-7">
      {product.variants.length > 0 && (
        <div className="border-t border-line pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            Select Option
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {product.variants.map((variant, idx) => {
              const label = `${variant.name}: ${variant.value}`;
              const active = selectedVariant === label;
              return (
                <button
                  key={`${label}-${idx}`}
                  type="button"
                  onClick={() => setSelectedVariant(label)}
                  className={`border px-4 py-2.5 text-xs font-medium transition ${
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-canvas text-ink hover:border-ink"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity */}
      <div className="flex items-center gap-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
          Quantity
        </span>
        <div className="inline-flex items-center border border-line">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={isOutOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-4 py-2.5 text-sm text-ink transition hover:bg-surface disabled:opacity-40"
          >
            −
          </button>
          <span className="min-w-12 px-4 text-center text-sm font-semibold tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={isOutOfStock || quantity >= product.stock}
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="px-4 py-2.5 text-sm text-ink transition hover:bg-surface disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => void addCurrentToCart(true)}
          className="flex-1 bg-brand px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
        >
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </button>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => void handleBuyNow()}
          className="border border-ink bg-canvas px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          Buy Now
        </button>

        <WishlistButton productId={product._id} />
      </div>
    </div>
  );
}
