"use client";

import { useAuthStore } from "@/lib/stores/auth.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

interface WishlistButtonProps {
  productId: string;
  /** `icon` = floating card button, `compact` = inline pill, `full` = large CTA. */
  variant?: "icon" | "compact" | "full";
  className?: string;
}

function HeartIcon({ filled, className = "h-[18px] w-[18px]" }: { filled: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20Z" />
    </svg>
  );
}

export default function WishlistButton({
  productId,
  variant = "full",
  className,
}: WishlistButtonProps) {
  const user = useAuthStore((s) => s.user);
  const productIds = useWishlistStore((s) => s.productIds);
  const toggleItem = useWishlistStore((s) => s.toggleItem);

  const wishlisted = productIds.includes(productId);

  const handleToggle = async () => {
    toggleItem(productId);

    if (user) {
      try {
        await fetch("/api/wishlist", {
          method: wishlisted ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ productId }),
        });
      } catch {
        // Keep optimistic UI state
      }
    }
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={() => void handleToggle()}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={wishlisted}
        className={
          className ??
          `flex h-9 w-9 items-center justify-center rounded-full bg-canvas/90 text-ink shadow-sm backdrop-blur transition hover:bg-canvas ${
            wishlisted ? "text-danger" : "text-ink/70"
          }`
        }
      >
        <HeartIcon filled={wishlisted} />
      </button>
    );
  }

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={() => void handleToggle()}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className={
          className ??
          `inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium transition ${
            wishlisted
              ? "border-gold bg-gold/10 text-gold"
              : "border-line bg-canvas text-ink/70 hover:border-ink"
          }`
        }
      >
        <HeartIcon filled={wishlisted} className="h-3.5 w-3.5" />
        {wishlisted ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void handleToggle()}
      aria-pressed={wishlisted}
      className={
        className ??
        `inline-flex items-center justify-center gap-2 border px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] transition ${
          wishlisted
            ? "border-gold bg-gold/10 text-gold"
            : "border-line-strong bg-canvas text-ink hover:border-ink"
        }`
      }
    >
      <HeartIcon filled={wishlisted} className="h-4 w-4" />
      {wishlisted ? "In Wishlist" : "Add to Wishlist"}
    </button>
  );
}
