interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div className={`animate-pulse bg-line/60 ${className}`} aria-hidden />
  );
}

/** Grid of product-card shaped skeletons. */
export function ProductGridSkeleton({
  count = 4,
  columns = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
}: {
  count?: number;
  columns?: string;
}) {
  return (
    <div className={`grid gap-x-6 gap-y-10 ${columns}`} aria-hidden>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex flex-col">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="mt-4 h-3 w-1/3" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <Skeleton className="mt-3 h-4 w-1/4" />
        </div>
      ))}
    </div>
  );
}
