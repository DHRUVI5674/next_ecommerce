import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";
import PriceDisplay, { getPricing } from "@/components/ui/PriceDisplay";
import RatingDisplay from "@/components/ui/RatingDisplay";
import type { ProductDTO } from "@/types/product";

interface ProductCardProps {
  product: ProductDTO;
  /** Optional priority hint for above-the-fold grids. */
  priority?: boolean;
}

const NEW_WINDOW_DAYS = 21;

function isNewArrival(createdAt?: string): boolean {
  if (!createdAt) return false;
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return Date.now() - created < NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const primaryImage = product.images[0] || "/images/placeholder.svg";
  const secondaryImage = product.images[1];
  const productHref = `/products/${product.slug || product._id}`;

  const { percent } = getPricing(product);
  const outOfStock = product.stock <= 0;

  const badge = outOfStock
    ? { label: "Out of Stock", tone: "bg-ink text-white" }
    : percent > 0
      ? { label: `−${percent}%`, tone: "bg-danger text-white" }
      : product.isFeatured
        ? { label: "Featured", tone: "bg-brand text-white" }
        : isNewArrival(product.createdAt)
          ? { label: "New", tone: "bg-gold text-ink" }
          : null;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
        <Link href={productHref} aria-label={product.name} className="absolute inset-0 block">
          <ProductImage
            src={primaryImage}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
          />
          {secondaryImage && (
            <ProductImage
              src={secondaryImage}
              alt={`${product.name} — alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition duration-700 ease-out group-hover:opacity-100"
            />
          )}
        </Link>

        {badge && (
          <span
            className={`absolute left-3 top-3 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${badge.tone}`}
          >
            {badge.label}
          </span>
        )}

        <div className="absolute right-3 top-3 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100 max-lg:opacity-100">
          <WishlistButton productId={product._id} variant="icon" />
        </div>

        {/* Quick add — slides up on hover (always available on touch devices). */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full opacity-0 transition duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 max-lg:translate-y-0 max-lg:opacity-100">
          <AddToCartButton product={product} variant="quick" />
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] uppercase tracking-[0.18em] text-muted">
            {product.brand || product.category}
          </span>
          <RatingDisplay rating={product.rating} numReviews={product.numReviews} />
        </div>

        <Link href={productHref} className="mt-2">
          <h3 className="line-clamp-2 text-[15px] font-medium leading-snug text-ink transition group-hover:text-gold">
            {product.name}
          </h3>
        </Link>

        <div className="mt-3 flex items-center justify-between gap-2">
          <PriceDisplay price={product.price} discountPrice={product.discountPrice} />
          {product.soldCount && product.soldCount > 0 ? (
            <span className="shrink-0 text-[11px] text-muted">
              {product.soldCount}+ sold
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
