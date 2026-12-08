import mongoose from "mongoose";
import connectToDatabase from "@/lib/db";
import Product from "@/models/Product";
import type {
  CategorySummary,
  PaginatedProductsResult,
  ProductDTO,
  ProductQueryOptions,
} from "@/types/product";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function slugToFlexiblePattern(slugOrName: string): RegExp {
  const parts = slugOrName
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean)
    .map(escapeRegex);

  if (parts.length === 0) {
    return /^$/;
  }

  return new RegExp(`^${parts.join("[\\s-]+")}$`, "i");
}

interface RawLeanProduct {
  _id: unknown;
  name: string;
  slug?: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  sku?: string;
  category: string;
  subCategory?: string;
  brand?: string;
  images?: string[];
  variants?: { name: string; value: string }[];
  specifications?: { label: string; value: string }[];
  rating?: number;
  numReviews?: number;
  soldCount?: number;
  isFeatured?: boolean;
  isActive?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export function serializeProduct(doc: RawLeanProduct): ProductDTO {
  return {
    _id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    price: doc.price,
    discountPrice: doc.discountPrice ?? null,
    stock: doc.stock,
    sku: doc.sku ?? "",
    category: doc.category,
    subCategory: doc.subCategory ?? "",
    brand: doc.brand ?? "",
    images: Array.isArray(doc.images) ? doc.images : [],
    variants: Array.isArray(doc.variants)
      ? doc.variants.map((v) => ({ name: v.name, value: v.value }))
      : [],
    specifications: Array.isArray(doc.specifications)
      ? doc.specifications.map((s) => ({ label: s.label, value: s.value }))
      : [],
    rating: doc.rating ?? 0,
    numReviews: doc.numReviews ?? 0,
    soldCount: doc.soldCount ?? 0,
    isFeatured: Boolean(doc.isFeatured),
    isActive: doc.isActive ?? true,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : undefined,
  };
}

function getSortQuery(sort?: string): Record<string, 1 | -1> {
  switch (sort) {
    case "price_asc":
      return { price: 1, createdAt: -1 };
    case "price_desc":
      return { price: -1, createdAt: -1 };
    case "rating":
      return { rating: -1, numReviews: -1, createdAt: -1 };
    case "bestselling":
      return { soldCount: -1, numReviews: -1, createdAt: -1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
}

export function getEffectivePrice(product: {
  price: number;
  discountPrice?: number | null;
}): number {
  if (
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product.price;
}

export async function getProducts(
  options: ProductQueryOptions = {}
): Promise<PaginatedProductsResult> {
  await connectToDatabase();

  const page = Math.max(1, Math.floor(Number(options.page) || 1));
  const limit = Math.min(48, Math.max(1, Math.floor(Number(options.limit) || 12)));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { isActive: true };

  if (options.search?.trim()) {
    const safeSearch = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [
      { name: safeSearch },
      { description: safeSearch },
      { brand: safeSearch },
      { category: safeSearch },
      { subCategory: safeSearch },
    ];
  }

  if (options.category?.trim()) {
    filter.category = slugToFlexiblePattern(options.category);
  }

  if (options.subCategory?.trim()) {
    filter.subCategory = slugToFlexiblePattern(options.subCategory);
  }

  if (options.brand?.trim()) {
    filter.brand = new RegExp(`^${escapeRegex(options.brand.trim())}$`, "i");
  }

  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    const priceRange: Record<string, number> = {};
    if (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) {
      priceRange.$gte = Math.max(0, options.minPrice);
    }
    if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice)) {
      priceRange.$lte = Math.max(0, options.maxPrice);
    }
    if (Object.keys(priceRange).length > 0) {
      filter.price = priceRange;
    }
  }

  if (
    options.minRating !== undefined &&
    !Number.isNaN(options.minRating) &&
    options.minRating > 0
  ) {
    filter.rating = { $gte: Math.min(5, options.minRating) };
  }

  if (options.inStock) {
    filter.stock = { $gt: 0 };
  }

  if (options.featured) {
    filter.isFeatured = true;
  }

  const sortQuery = getSortQuery(options.sort);

  const [rawProducts, total] = await Promise.all([
    Product.find(filter)
      .sort(sortQuery)
      .skip(skip)
      .limit(limit)
      .lean<RawLeanProduct[]>(),
    Product.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    products: rawProducts.map(serializeProduct),
    total,
    currentPage: Math.min(page, totalPages),
    totalPages,
    limit,
  };
}

export async function getProductByIdOrSlug(
  idOrSlug: string
): Promise<ProductDTO | null> {
  const trimmed = idOrSlug.trim();
  if (!trimmed) {
    return null;
  }

  await connectToDatabase();

  const isObjectId = mongoose.Types.ObjectId.isValid(trimmed);
  const query = isObjectId
    ? { _id: trimmed, isActive: true }
    : { slug: trimmed.toLowerCase(), isActive: true };

  const doc = await Product.findOne(query).lean<RawLeanProduct | null>();
  return doc ? serializeProduct(doc) : null;
}

export async function getProductsByCategory(
  category: string,
  options: Omit<ProductQueryOptions, "category"> = {}
): Promise<PaginatedProductsResult> {
  return getProducts({ ...options, category });
}

export async function getFeaturedProducts(limit = 4): Promise<ProductDTO[]> {
  await connectToDatabase();

  const safeLimit = Math.min(24, Math.max(1, limit));

  let docs = await Product.find({ isActive: true, isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean<RawLeanProduct[]>();

  if (docs.length === 0) {
    docs = await Product.find({ isActive: true })
      .sort({ rating: -1, createdAt: -1 })
      .limit(safeLimit)
      .lean<RawLeanProduct[]>();
  }

  return docs.map(serializeProduct);
}

export async function getNewestProducts(limit = 4): Promise<ProductDTO[]> {
  await connectToDatabase();
  const safeLimit = Math.min(24, Math.max(1, limit));
  const docs = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean<RawLeanProduct[]>();
  return docs.map(serializeProduct);
}

export async function getBestSellingProducts(limit = 4): Promise<ProductDTO[]> {
  await connectToDatabase();
  const safeLimit = Math.min(24, Math.max(1, limit));
  const docs = await Product.find({ isActive: true })
    .sort({ soldCount: -1, numReviews: -1, createdAt: -1 })
    .limit(safeLimit)
    .lean<RawLeanProduct[]>();
  return docs.map(serializeProduct);
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<ProductDTO[]> {
  await connectToDatabase();

  const safeLimit = Math.min(12, Math.max(1, limit));
  const filter: Record<string, unknown> = {
    isActive: true,
    category: slugToFlexiblePattern(category),
  };

  if (mongoose.Types.ObjectId.isValid(productId)) {
    filter._id = { $ne: new mongoose.Types.ObjectId(productId) };
  }

  const docs = await Product.find(filter)
    .sort({ rating: -1, createdAt: -1 })
    .limit(safeLimit)
    .lean<RawLeanProduct[]>();

  return docs.map(serializeProduct);
}

export async function getAllBrands(): Promise<string[]> {
  await connectToDatabase();
  const brands = await Product.distinct("brand", {
    isActive: true,
    brand: { $nin: ["", null] },
  });
  return brands.filter((b): b is string => typeof b === "string" && b.trim().length > 0).sort();
}

export async function getCategoriesWithSubcategories(): Promise<
  CategorySummary[]
> {
  await connectToDatabase();

  const docs = await Product.find(
    { isActive: true },
    { category: 1, subCategory: 1 }
  ).lean<{ category: string; subCategory?: string }[]>();

  const categoryMap = new Map<
    string,
    {
      name: string;
      count: number;
      subMap: Map<string, { name: string; count: number }>;
    }
  >();

  for (const item of docs) {
    const categoryName = item.category.trim();
    if (!categoryName) continue;

    const categoryKey = toSlug(categoryName);
    let entry = categoryMap.get(categoryKey);
    if (!entry) {
      entry = { name: categoryName, count: 0, subMap: new Map() };
      categoryMap.set(categoryKey, entry);
    }
    entry.count += 1;

    const subName = item.subCategory?.trim();
    if (subName) {
      const subKey = toSlug(subName);
      const existingSub = entry.subMap.get(subKey);
      if (existingSub) {
        existingSub.count += 1;
      } else {
        entry.subMap.set(subKey, { name: subName, count: 1 });
      }
    }
  }

  return Array.from(categoryMap.entries())
    .map(([slug, data]) => ({
      category: data.name,
      slug,
      productCount: data.count,
      subCategories: Array.from(data.subMap.entries())
        .map(([subSlug, sub]) => ({
          name: sub.name,
          slug: subSlug,
          productCount: sub.count,
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.category.localeCompare(b.category));
}
