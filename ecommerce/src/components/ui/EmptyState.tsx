import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}

export default function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center border border-dashed border-line-strong bg-surface px-6 py-16 text-center ${className}`}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-canvas">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6 text-gold"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          aria-hidden
        >
          <path d="M6 8h12l-1 12H7L6 8Z" strokeLinejoin="round" />
          <path d="M9 8a3 3 0 0 1 6 0" strokeLinecap="round" />
        </svg>
      </span>
      <h3 className="mt-5 font-display text-xl font-medium text-ink">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm leading-7 text-muted">{description}</p>
      )}
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-7 inline-block bg-brand px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
