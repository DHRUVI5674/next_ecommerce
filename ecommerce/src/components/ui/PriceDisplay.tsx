import type { ProductDTO } from "@/types/product";

interface PriceDisplayProps {
  price: number;
  discountPrice?: number | null;
  /** "sm" for cards, "lg" for the product detail page. */
  size?: "sm" | "lg";
  className?: string;
}

export function getPricing(product: Pick<ProductDTO, "price" | "discountPrice">) {
  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const effective = hasDiscount ? product.discountPrice! : product.price;
  const percent = hasDiscount
    ? Math.round((1 - product.discountPrice! / product.price) * 100)
    : 0;
  return { hasDiscount, effective, percent };
}

function formatINR(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function PriceDisplay({
  price,
  discountPrice,
  size = "sm",
  className = "",
}: PriceDisplayProps) {
  const { hasDiscount, effective } = getPricing({ price, discountPrice });

  const mainClass =
    size === "lg" ? "text-2xl font-semibold" : "text-[15px] font-semibold";
  const oldClass = size === "lg" ? "text-sm" : "text-xs";

  return (
    <div className={`flex flex-wrap items-baseline gap-2 ${className}`}>
      <span className={`${mainClass} text-ink`}>{formatINR(effective)}</span>
      {hasDiscount && (
        <span className={`${oldClass} text-muted line-through`}>
          {formatINR(price)}
        </span>
      )}
    </div>
  );
}
