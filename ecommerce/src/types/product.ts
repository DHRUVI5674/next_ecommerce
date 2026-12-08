export interface ProductVariant {
  name: string;
  value: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug?: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  sku?: string;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  specifications?: ProductSpecification[];
  rating: number;
  numReviews: number;
  soldCount?: number;
  isFeatured?: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ProductSortOption =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "rating"
  | "bestselling";

export interface ProductQueryOptions {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  featured?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

/** Raw, string-typed search params used by the storefront listing URL contract. */
export interface ProductListingParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
  sort?: string;
  inStock?: string;
  page?: string;
}

export interface PaginatedProductsResult {
  products: ProductDTO[];
  total: number;
  currentPage: number;
  totalPages: number;
  limit: number;
}

export interface CategorySummary {
  category: string;
  slug: string;
  productCount: number;
  subCategories: {
    name: string;
    slug: string;
    productCount: number;
  }[];
}
