import { ProductGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      {/* Breadcrumb */}
      <Skeleton className="h-3 w-40" />

      {/* Heading */}
      <div className="mt-6 max-w-2xl">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-4 h-12 w-80 max-w-full" />
        <Skeleton className="mt-4 h-4 w-full max-w-xl" />
      </div>

      <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <div className="hidden space-y-7 lg:block">
          <Skeleton className="h-5 w-20" />
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="space-y-2.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-11 w-full" />
            </div>
          ))}
        </div>

        {/* Results */}
        <div>
          <div className="flex items-center justify-between border-b border-line pb-6">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-56" />
          </div>
          <div className="mt-10">
            <ProductGridSkeleton
              count={8}
              columns="grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
