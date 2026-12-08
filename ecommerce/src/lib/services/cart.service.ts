import mongoose from "mongoose";
import Product from "@/models/Product";
import { getEffectivePrice } from "@/lib/services/product.service";

interface HydratedProduct {
  _id: unknown;
  name: string;
  slug?: string;
  price: number;
  discountPrice?: number | null;
  images?: string[];
  stock: number;
  isActive?: boolean;
}

export async function hydrateUserCart(
  rawItems: { productId: unknown; variant?: string; quantity: number }[]
) {
  const validIds = rawItems
    .map((i) => String(i.productId))
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validIds.length === 0) {
    return [];
  }

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  })
    .select("_id name slug price discountPrice images stock isActive")
    .lean<HydratedProduct[]>();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const hydrated = [];
  for (const item of rawItems) {
    const product = productMap.get(String(item.productId));
    if (!product || product.stock <= 0) continue;

    hydrated.push({
      productId: String(product._id),
      name: product.name,
      slug: product.slug,
      price: getEffectivePrice(product),
      image: product.images?.[0] || "/images/placeholder.svg",
      variant: item.variant?.trim() || "Default",
      quantity: Math.min(product.stock, Math.max(1, item.quantity)),
      stock: product.stock,
    });
  }

  return hydrated;
}
