interface RatingDisplayProps {
  rating: number;
  numReviews?: number;
  size?: "sm" | "md";
  className?: string;
}

function StarRow({
  className,
  dimension,
}: {
  className: string;
  dimension: string;
}) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <svg
          key={index}
          viewBox="0 0 20 20"
          className={`${dimension} shrink-0`}
          fill="currentColor"
          aria-hidden
        >
          <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9 4.8 17.6l1-5.8L1.6 7.7l5.8-.8z" />
        </svg>
      ))}
    </span>
  );
}

export default function RatingDisplay({
  rating,
  numReviews,
  size = "sm",
  className = "",
}: RatingDisplayProps) {
  if (!rating || rating <= 0) return null;

  const percent = Math.max(0, Math.min(100, (rating / 5) * 100));
  const dimension = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <div
      className={`flex items-center gap-1.5 ${className}`}
      aria-label={`Rated ${rating.toFixed(1)} out of 5`}
    >
      <span className="relative inline-flex">
        <StarRow className="text-line-strong" dimension={dimension} />
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${percent}%` }}
        >
          <StarRow className="text-gold" dimension={dimension} />
        </span>
      </span>
      <span className={`text-muted ${size === "md" ? "text-sm" : "text-xs"}`}>
        {rating.toFixed(1)}
        {typeof numReviews === "number" && (
          <span className="text-muted/70"> ({numReviews})</span>
        )}
      </span>
    </div>
  );
}
