"use client";

import { useRouter } from "next/navigation";
import type { ProductListingParams } from "@/types/product";

interface SortDropdownProps {
  params: ProductListingParams;
  className?: string;
}

/** Ordered to match the `sort` query-param values consumed by the catalog. */
const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "bestselling", label: "Best Selling" },
  { value: "rating", label: "Top Rated" },
];

export default function SortDropdown({
  params,
  className = "",
}: SortDropdownProps) {
  const router = useRouter();

  const handleChange = (next: string) => {
    const query = new URLSearchParams();
    const keys: (keyof ProductListingParams)[] = [
      "search",
      "category",
      "subCategory",
      "brand",
      "minPrice",
      "maxPrice",
      "minRating",
      "inStock",
    ];
    for (const key of keys) {
      const existing = params[key];
      if (existing) query.set(key, existing);
    }
    if (next) query.set("sort", next);

    const queryString = query.toString();
    router.push(queryString ? `/products?${queryString}` : "/products", {
      scroll: false,
    });
  };

  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">Sort products</span>
      <select
        key={params.sort ?? "featured"}
        defaultValue={params.sort ?? ""}
        onChange={(event) => handleChange(event.target.value)}
        className="cursor-pointer border border-line bg-canvas py-2.5 pl-3.5 pr-9 text-sm text-ink outline-none transition focus:border-ink"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.label} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-3 h-4 w-4 text-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </label>
  );
}
