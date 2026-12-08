import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { categoryImage } from "@/lib/images";
import { getCategoriesWithSubcategories } from "@/lib/services/product.service";
import type { CategorySummary } from "@/types/product";

async function CategoriesList() {
  await connection();
  let categories: CategorySummary[] = [];
  let hasError = false;

  try {
    categories = await getCategoriesWithSubcategories();
  } catch {
    hasError = true;
  }

  if (hasError) {
    return (
      <div className="mt-10 border border-line bg-surface px-8 py-14 text-center">
        <p className="font-display text-xl font-medium text-ink">
          Unable to load categories
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted">
          We couldn&apos;t reach the catalog right now. Please try again shortly.
        </p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <EmptyState
        className="mt-10"
        title="No categories yet"
        description="Departments will appear here once products are added to the catalog."
        actionLabel="Browse all products"
        actionHref="/products"
      />
    );
  }

  return (
    <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((cat) => (
        <article key={cat.slug} className="group flex flex-col border border-line bg-canvas">
          <Link
            href={`/categories/${cat.slug}`}
            className="relative block aspect-[4/3] overflow-hidden bg-surface"
            aria-label={`Shop ${cat.category}`}
          >
            <Image
              src={categoryImage(cat.category)}
              alt={`${cat.category} collection`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand/80 via-brand/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold-soft">
                {cat.productCount} {cat.productCount === 1 ? "Item" : "Items"}
              </p>
              <h2 className="mt-2 font-display text-2xl font-medium text-white">
                {cat.category}
              </h2>
            </div>
          </Link>

          <div className="flex flex-1 flex-col p-6">
            {cat.subCategories.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {cat.subCategories.slice(0, 4).map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/categories/${cat.slug}/${sub.slug}`}
                    className="border border-line px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-muted transition hover:border-ink hover:text-ink"
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">
                Explore the full {cat.category} collection.
              </p>
            )}

            <Link
              href={`/categories/${cat.slug}`}
              className="group/link mt-auto inline-flex items-center gap-2 pt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink"
            >
              <span className="border-b border-ink/30 pb-0.5 transition group-hover/link:border-gold">
                Shop {cat.category}
              </span>
              <span aria-hidden className="transition group-hover/link:translate-x-0.5">
                →
              </span>
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Categories" }]} />

      <div className="mt-6 max-w-2xl animate-fade-up">
        <p className="eyebrow">Departments</p>
        <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-ink md:text-5xl">
          Shop by Category
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Browse the collections that make up the AVORA world — from sound and
          living to fashion and everyday craft.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="border border-line">
                <Skeleton className="aspect-[4/3] w-full" />
                <div className="space-y-3 p-6">
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        }
      >
        <CategoriesList />
      </Suspense>
    </div>
  );
}
