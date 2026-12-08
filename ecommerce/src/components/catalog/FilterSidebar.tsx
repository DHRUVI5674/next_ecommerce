"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CategorySummary, ProductListingParams } from "@/types/product";

interface FilterSidebarProps {
  categories: CategorySummary[];
  brands: string[];
  params: ProductListingParams;
  /** Distinguishes input ids when the panel is rendered twice (desktop + drawer). */
  idPrefix?: string;
  /** Optional hook so the mobile drawer can close itself after a submit. */
  onSubmit?: () => void;
}

const GROUP_CLASS = "border-b border-line pb-7";
const LABEL_CLASS =
  "mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted";
const FIELD_CLASS =
  "w-full border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-ink";

export default function FilterSidebar({
  categories,
  brands,
  params,
  idPrefix = "filters",
  onSubmit,
}: FilterSidebarProps) {
  const [category, setCategory] = useState(params.category ?? "");
  const [subCategory, setSubCategory] = useState(params.subCategory ?? "");

  const subCategories = useMemo(
    () => categories.find((c) => c.slug === category)?.subCategories ?? [],
    [categories, category]
  );

  const hasActiveFilters = Boolean(
    params.search ||
      params.category ||
      params.subCategory ||
      params.brand ||
      params.minPrice ||
      params.maxPrice ||
      params.minRating ||
      params.inStock
  );

  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <form action="/products" method="GET" onSubmit={onSubmit} className="space-y-7">
      {params.sort && <input type="hidden" name="sort" value={params.sort} />}

      {/* Search */}
      <div className={GROUP_CLASS}>
        <label htmlFor={id("search")} className={LABEL_CLASS}>
          Search
        </label>
        <input
          id={id("search")}
          name="search"
          type="text"
          defaultValue={params.search ?? ""}
          placeholder="Search products, brands…"
          className={FIELD_CLASS}
        />
      </div>

      {/* Category */}
      <div className={GROUP_CLASS}>
        <label htmlFor={id("category")} className={LABEL_CLASS}>
          Category
        </label>
        <select
          id={id("category")}
          name="category"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setSubCategory("");
          }}
          className={FIELD_CLASS}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.category} ({cat.productCount})
            </option>
          ))}
        </select>
      </div>

      {/* Subcategory */}
      <div className={GROUP_CLASS}>
        <label htmlFor={id("subCategory")} className={LABEL_CLASS}>
          Subcategory
        </label>
        <select
          id={id("subCategory")}
          name="subCategory"
          value={subCategory}
          onChange={(event) => setSubCategory(event.target.value)}
          disabled={subCategories.length === 0 && !subCategory}
          className={`${FIELD_CLASS} disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted`}
        >
          <option value="">All Subcategories</option>
          {subCategories.map((sub) => (
            <option key={sub.slug} value={sub.slug}>
              {sub.name} ({sub.productCount})
            </option>
          ))}
          {subCategory &&
            !subCategories.some((sub) => sub.slug === subCategory) && (
              <option value={subCategory}>
                {subCategory.replace(/-/g, " ")}
              </option>
            )}
        </select>
      </div>

      {/* Brand */}
      <div className={GROUP_CLASS}>
        <label htmlFor={id("brand")} className={LABEL_CLASS}>
          Brand
        </label>
        <select
          id={id("brand")}
          name="brand"
          defaultValue={params.brand ?? ""}
          className={FIELD_CLASS}
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Price range */}
      <div className={GROUP_CLASS}>
        <span className={LABEL_CLASS}>Price Range (₹)</span>
        <div className="flex items-center gap-2">
          <input
            id={id("minPrice")}
            name="minPrice"
            type="number"
            min="0"
            inputMode="numeric"
            defaultValue={params.minPrice ?? ""}
            placeholder="Min"
            aria-label="Minimum price"
            className={`${FIELD_CLASS} text-center`}
          />
          <span aria-hidden className="text-muted">
            –
          </span>
          <input
            id={id("maxPrice")}
            name="maxPrice"
            type="number"
            min="0"
            inputMode="numeric"
            defaultValue={params.maxPrice ?? ""}
            placeholder="Max"
            aria-label="Maximum price"
            className={`${FIELD_CLASS} text-center`}
          />
        </div>
      </div>

      {/* Rating */}
      <div className={GROUP_CLASS}>
        <label htmlFor={id("minRating")} className={LABEL_CLASS}>
          Minimum Rating
        </label>
        <select
          id={id("minRating")}
          name="minRating"
          defaultValue={params.minRating ?? ""}
          className={FIELD_CLASS}
        >
          <option value="">Any Rating</option>
          <option value="4">4★ &amp; up</option>
          <option value="3">3★ &amp; up</option>
          <option value="2">2★ &amp; up</option>
        </select>
      </div>

      {/* Availability */}
      <div className="pb-1">
        <span className={LABEL_CLASS}>Availability</span>
        <label
          htmlFor={id("inStock")}
          className="flex cursor-pointer items-center gap-3 text-sm text-ink"
        >
          <input
            id={id("inStock")}
            type="checkbox"
            name="inStock"
            value="true"
            defaultChecked={params.inStock === "true"}
            className="h-4 w-4 accent-[var(--color-brand)]"
          />
          In stock only
        </label>
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <button
          type="submit"
          className="w-full bg-brand px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
        >
          Apply Filters
        </button>
        {hasActiveFilters && (
          <Link
            href="/products"
            className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-muted transition hover:text-ink"
          >
            Clear all
          </Link>
        )}
      </div>
    </form>
  );
}
