import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import ProductCard from "@/components/ProductCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/Skeleton";
import SortDropdown from "@/components/catalog/SortDropdown";
import FilterSidebar from "@/components/catalog/FilterSidebar";
import FilterDrawer from "@/components/catalog/FilterDrawer";
import {
  getAllBrands,
  getCategoriesWithSubcategories,
  getProducts,
} from "@/lib/services/product.service";
import type {
  CategorySummary,
  PaginatedProductsResult,
  ProductListingParams,
} from "@/types/product";

type RawSearchParams = ProductListingParams;

interface ProductsPageProps {
  searchParams: Promise<RawSearchParams>;
}

const GRID_CLASS =
  "grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:gap-x-6 xl:grid-cols-4";

const PRESERVED_KEYS: (keyof RawSearchParams)[] = [
  "search",
  "category",
  "subCategory",
  "brand",
  "minPrice",
  "maxPrice",
  "minRating",
  "sort",
  "inStock",
];

function buildPageHref(params: RawSearchParams, targetPage: number): string {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.subCategory) query.set("subCategory", params.subCategory);
  if (params.brand) query.set("brand", params.brand);
  if (params.minPrice) query.set("minPrice", params.minPrice);
  if (params.maxPrice) query.set("maxPrice", params.maxPrice);
  if (params.minRating) query.set("minRating", params.minRating);
  if (params.sort) query.set("sort", params.sort);
  if (params.inStock) query.set("inStock", params.inStock);
  query.set("page", String(targetPage));
  return `/products?${query.toString()}`;
}

function buildClearHref(
  params: RawSearchParams,
  ...keysToRemove: (keyof RawSearchParams)[]
): string {
  const query = new URLSearchParams();
  for (const key of PRESERVED_KEYS) {
    if (keysToRemove.includes(key)) continue;
    const value = params[key];
    if (value) query.set(key, value);
  }
  const queryString = query.toString();
  return queryString ? `/products?${queryString}` : "/products";
}

function parseNumber(value?: string): number | undefined {
  if (value === undefined || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

async function ProductsCatalog({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  await connection();
  const params = await searchParams;
  const pageNumber = Math.max(1, Number(params.page) || 1);
  const inStockOnly = params.inStock === "true";
  const minPrice = parseNumber(params.minPrice);
  const maxPrice = parseNumber(params.maxPrice);
  const minRating = parseNumber(params.minRating);

  let data: PaginatedProductsResult | null = null;
  let categories: CategorySummary[] = [];
  let brands: string[] = [];
  let hasError = false;

  try {
    [data, categories, brands] = await Promise.all([
      getProducts({
        search: params.search,
        category: params.category,
        subCategory: params.subCategory,
        brand: params.brand,
        minPrice,
        maxPrice,
        minRating,
        sort: params.sort,
        inStock: inStockOnly,
        page: pageNumber,
        limit: 12,
      }),
      getCategoriesWithSubcategories(),
      getAllBrands(),
    ]);
  } catch {
    hasError = true;
  }

  if (hasError || !data) {
    return (
      <div className="mt-10 border border-line bg-surface px-8 py-16 text-center">
        <p className="eyebrow text-danger">Something went wrong</p>
        <h2 className="mt-4 font-display text-2xl font-medium text-ink">
          Unable to load products
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
          We couldn&apos;t reach the catalog right now. Please check your
          connection and try again.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-block bg-brand px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
        >
          Retry
        </Link>
      </div>
    );
  }

  const selectedCategory = categories.find(
    (cat) => cat.slug === params.category
  );

  const activeFilters: { label: string; href: string }[] = [];
  if (params.search) {
    activeFilters.push({
      label: `Search: “${params.search}”`,
      href: buildClearHref(params, "search"),
    });
  }
  if (selectedCategory) {
    activeFilters.push({
      label: selectedCategory.category,
      href: buildClearHref(params, "category", "subCategory"),
    });
  }
  if (params.subCategory) {
    activeFilters.push({
      label: params.subCategory.replace(/-/g, " "),
      href: buildClearHref(params, "subCategory"),
    });
  }
  if (params.brand) {
    activeFilters.push({
      label: params.brand,
      href: buildClearHref(params, "brand"),
    });
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceLabel =
      minPrice !== undefined && maxPrice !== undefined
        ? `₹${minPrice} – ₹${maxPrice}`
        : minPrice !== undefined
          ? `Above ₹${minPrice}`
          : `Below ₹${maxPrice}`;
    activeFilters.push({
      label: priceLabel,
      href: buildClearHref(params, "minPrice", "maxPrice"),
    });
  }
  if (minRating !== undefined) {
    activeFilters.push({
      label: `${minRating}★ & up`,
      href: buildClearHref(params, "minRating"),
    });
  }
  if (inStockOnly) {
    activeFilters.push({
      label: "In stock only",
      href: buildClearHref(params, "inStock"),
    });
  }

  return (
    <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[260px_1fr]">
      {/* Desktop filters */}
      <aside className="hidden lg:block">
        <div className="lg:sticky lg:top-24">
          <p className="mb-6 font-display text-lg font-medium text-ink">
            Refine
          </p>
          <FilterSidebar
            categories={categories}
            brands={brands}
            params={params}
            idPrefix="desktop"
          />
        </div>
      </aside>

      {/* Results */}
      <section>
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <FilterDrawer
              categories={categories}
              brands={brands}
              params={params}
              activeCount={activeFilters.length}
            />
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
              {data.total} {data.total === 1 ? "Product" : "Products"}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form
              action="/products"
              method="GET"
              className="relative flex items-center"
            >
              {PRESERVED_KEYS.filter((key) => key !== "search").map((key) => {
                const value = params[key];
                return value ? (
                  <input key={key} type="hidden" name={key} value={value} />
                ) : null;
              })}
              <input
                name="search"
                type="search"
                defaultValue={params.search ?? ""}
                placeholder="Search products"
                aria-label="Search products"
                className="w-full border border-line bg-canvas py-2.5 pl-4 pr-11 text-sm text-ink outline-none transition focus:border-ink sm:w-64"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-0 flex h-full w-11 items-center justify-center border-l border-line text-muted transition hover:text-ink"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.2-3.2" />
                </svg>
              </button>
            </form>

            <SortDropdown params={params} />
          </div>
        </div>

        {/* Active filters */}
        {activeFilters.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {activeFilters.map((filter) => (
              <Link
                key={filter.label}
                href={filter.href}
                className="group inline-flex items-center gap-2 border border-line bg-surface px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-ink transition hover:border-ink"
              >
                {filter.label}
                <span
                  aria-hidden
                  className="text-muted transition group-hover:text-ink"
                >
                  ×
                </span>
              </Link>
            ))}
            <Link
              href="/products"
              className="ml-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold transition hover:text-ink"
            >
              Clear all
            </Link>
          </div>
        )}

        {/* Grid */}
        {data.products.length === 0 ? (
          <EmptyState
            className="mt-8"
            title="No products found"
            description="We couldn't find anything matching these filters. Try broadening your search or clearing the active selections."
            actionLabel="Reset catalog"
            actionHref="/products"
          />
        ) : (
          <div className={`mt-10 ${GRID_CLASS}`}>
            {data.products.map((product, index) => (
              <ProductCard
                key={product._id}
                product={product}
                priority={index < 4}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data.totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-16 flex items-center justify-center gap-4"
          >
            {data.currentPage > 1 ? (
              <Link
                href={buildPageHref(params, data.currentPage - 1)}
                className="inline-flex items-center gap-2 border border-line-strong px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:border-ink"
              >
                <span aria-hidden>←</span> Previous
              </Link>
            ) : (
              <span className="inline-flex items-center gap-2 border border-line px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted opacity-50">
                <span aria-hidden>←</span> Previous
              </span>
            )}

            <span className="text-[11px] uppercase tracking-[0.18em] text-muted">
              Page {data.currentPage} of {data.totalPages}
            </span>

            {data.currentPage < data.totalPages ? (
              <Link
                href={buildPageHref(params, data.currentPage + 1)}
                className="inline-flex items-center gap-2 border border-line-strong px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:border-ink"
              >
                Next <span aria-hidden>→</span>
              </Link>
            ) : (
              <span className="inline-flex items-center gap-2 border border-line px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted opacity-50">
                Next <span aria-hidden>→</span>
              </span>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}

function CatalogFallback() {
  return (
    <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[260px_1fr]">
      <div className="hidden space-y-6 lg:block">
        <Skeleton className="h-5 w-24" />
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-11 w-full" />
        ))}
      </div>
      <div>
        <div className="flex items-center justify-between border-b border-line pb-6">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-64" />
        </div>
        <div className="mt-10">
          <ProductGridSkeleton
            count={8}
            columns="grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
          />
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop" }]} />

      <div className="mt-6 max-w-2xl animate-fade-up">
        <p className="eyebrow">The Collection</p>
        <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-ink md:text-5xl">
          Shop All Products
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Explore the full AVORA edit — thoughtfully curated across every
          department, with filters to help you find exactly what you love.
        </p>
      </div>

      <Suspense fallback={<CatalogFallback />}>
        <ProductsCatalog searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
