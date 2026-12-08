"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useAuthStore } from "@/lib/stores/auth.store";
import type { ProductDTO } from "@/types/product";

interface AddToCartButtonProps {
  product: ProductDTO;
  /** `solid` = filled CTA, `outline` = bordered, `quick` = card hover action. */
  variant?: "solid" | "outline" | "quick";
  className?: string;
}

const VARIANT_CLASSES: Record<
  NonNullable<AddToCartButtonProps["variant"]>,
  string
> = {
  solid:
    "bg-brand px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft",
  outline:
    "border border-ink px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-ink hover:text-white",
  quick:
    "w-full bg-ink/95 px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur transition hover:bg-ink",
};

export default function AddToCartButton({
  product,
  variant = "outline",
  className,
}: AddToCartButtonProps) {
  const addItem = useCartStore((s) => s.addItem);
  const syncWithServer = useCartStore((s) => s.syncWithServer);
  const user = useAuthStore((s) => s.user);
  const [added, setAdded] = useState(false);

  const isOutOfStock = product.stock <= 0;

  const effectivePrice =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  const defaultVariant =
    product.variants.length > 0
      ? `${product.variants[0].name}: ${product.variants[0].value}`
      : "Default";

  const handleAdd = async () => {
    if (isOutOfStock) return;

    addItem({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      price: effectivePrice,
      image: product.images[0] || "/images/placeholder.svg",
      variant: defaultVariant,
      quantity: 1,
      stock: product.stock,
    });

    if (user) {
      await syncWithServer();
    }

    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  const label = isOutOfStock ? "Out of Stock" : added ? "Added ✓" : "Add to Cart";

  return (
    <button
      type="button"
      onClick={() => void handleAdd()}
      disabled={isOutOfStock}
      aria-label={`Add ${product.name} to cart`}
      className={
        className ??
        `${VARIANT_CLASSES[variant]} disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-muted`
      }
    >
      {label}
    </button>
  );
}
