import { Suspense, cache } from "react";
import { connection } from "next/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCategoriesWithSubcategories } from "@/lib/services/product.service";
import type { CategorySummary } from "@/types/product";

/** Dedupes the category lookup across the header and footer per request. */
const loadCategories = cache(async (): Promise<CategorySummary[]> => {
  try {
    await connection();
    return await getCategoriesWithSubcategories();
  } catch {
    return [];
  }
});

async function StoreNavbar() {
  const categories = await loadCategories();
  return <Navbar categories={categories} />;
}

async function StoreFooter() {
  const categories = await loadCategories();
  return <Footer categories={categories} />;
}

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={<div className="h-[68px] border-b border-line bg-canvas" />}>
        <StoreNavbar />
      </Suspense>

      <main className="min-h-screen bg-canvas text-ink">{children}</main>

      <Suspense fallback={<div className="h-64 bg-brand" />}>
        <StoreFooter />
      </Suspense>
    </>
  );
}
