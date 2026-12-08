import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import ProductCard from "@/components/ProductCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/Skeleton";
import {
  getCategoriesWithSubcategories,
  getProductsByCategory,
} from "@/lib/services/product.service";
import type { CategorySummary, PaginatedProductsResult } from "@/types/product";

type Props = {
  params: Promise<{ slug: string }>;
};

const GRID_CLASS =
  "grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:gap-x-6 xl:grid-cols-4";

async function CategoryContent({ params }: Props) {
  await connection();
  const { slug } = await params;

  let result: PaginatedProductsResult | null = null;
  let categories: CategorySummary[] = [];
  let hasError = false;

  try {
    [result, categories] = await Promise.all([
      getProductsByCategory(slug, { limit: 24 }),
      getCategoriesWithSubcategories(),
    ]);
  } catch {
    hasError = true;
  }

  if (hasError || !result) {
    return (
      <div className="mt-10 border border-line bg-surface px-8 py-14 text-center">
        <p className="font-display text-xl font-medium text-ink">
          Unable to load this category
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted">
          Please try again shortly, or browse the full catalog in the meantime.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-block bg-brand px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
        >
          Browse all products
        </Link>
      </div>
    );
  }

  const currentCategory = categories.find((cat) => cat.slug === slug);
  const displayTitle = currentCategory?.category || slug.replaceAll("-", " ");

  return (
    <>
      <div className="mt-6 max-w-2xl animate-fade-up">
        <p className="eyebrow">Category</p>
        <h1 className="mt-4 font-display text-4xl font-medium capitalize tracking-tight text-ink md:text-5xl">
          {displayTitle}
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          {result.total} {result.total === 1 ? "product" : "products"} in this
          department.
        </p>
      </div>

      {currentCategory && currentCategory.subCategories.length > 0 && (
        <div className="mt-10 border-t border-line pt-8">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            Subcategories
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {currentCategory.subCategories.map((sub) => (
              <Link
                key={sub.slug}
                href={`/categories/${slug}/${sub.slug}`}
                className="border border-line bg-canvas px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink transition hover:border-ink hover:bg-ink hover:text-white"
              >
                {sub.name} ({sub.productCount})
              </Link>
            ))}
          </div>
        </div>
      )}

      {result.products.length === 0 ? (
        <EmptyState
          className="mt-10"
          title="Nothing here yet"
          description="This category doesn't have any products available right now."
          actionLabel="Browse all products"
          actionHref="/products"
        />
      ) : (
        <div className={`mt-12 ${GRID_CLASS}`}>
          {result.products.map((product, index) => (
            <ProductCard
              key={product._id}
              product={product}
              priority={index < 4}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function CategoryPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          { label: "Category" },
        ]}
      />

      <Suspense
        fallback={
          <div className="mt-6">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-4 h-12 w-72 max-w-full" />
            <Skeleton className="mt-4 h-4 w-56" />
            <div className="mt-12">
              <ProductGridSkeleton
                count={8}
                columns="grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
              />
            </div>
          </div>
        }
      >
        <CategoryContent params={params} />
      </Suspense>
    </div>
  );
}
