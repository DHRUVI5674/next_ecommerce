"use client";

import { useEffect, useState } from "react";
import FilterSidebar from "./FilterSidebar";
import type { CategorySummary, ProductListingParams } from "@/types/product";

interface FilterDrawerProps {
  categories: CategorySummary[];
  brands: string[];
  params: ProductListingParams;
  activeCount: number;
}

export default function FilterDrawer({
  categories,
  brands,
  params,
  activeCount,
}: FilterDrawerProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 border border-line-strong bg-canvas px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:border-ink lg:hidden"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          aria-hidden
        >
          <path d="M4 7h16M7 12h10M10 17h4" />
        </svg>
        Filters{activeCount > 0 ? ` (${activeCount})` : ""}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Product filters"
        >
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full animate-fade-in bg-ink/40 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm animate-fade-in flex-col bg-canvas shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <p className="font-display text-lg font-medium text-ink">Filters</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center border border-line text-ink transition hover:border-ink"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="scrollbar-slim flex-1 overflow-y-auto px-6 py-6">
              <FilterSidebar
                categories={categories}
                brands={brands}
                params={params}
                idPrefix="drawer"
                onSubmit={() => setOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
