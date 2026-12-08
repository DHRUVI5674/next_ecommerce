export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 99;

export interface PricedLineInput {
  price: number;
  discountPrice?: number | null;
  quantity: number;
}

export interface CartTotalsSummary {
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  freeShippingRemaining: number;
}

export function calculateCartTotals(
  items: PricedLineInput[]
): CartTotalsSummary {
  let subtotal = 0;
  let discount = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    const basePrice = Math.max(0, item.price);
    const hasValidDiscount =
      typeof item.discountPrice === "number" &&
      item.discountPrice > 0 &&
      item.discountPrice < basePrice;
    const effective = hasValidDiscount ? item.discountPrice! : basePrice;

    subtotal += effective * qty;
    if (hasValidDiscount) {
      discount += (basePrice - effective) * qty;
    }
  }

  const shippingCost =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;

  const total = subtotal + shippingCost;
  const freeShippingRemaining =
    subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    subtotal,
    discount,
    shippingCost,
    total,
    freeShippingRemaining,
  };
}
