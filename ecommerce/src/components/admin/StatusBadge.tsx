/**
 * Presentational status pill for order statuses.
 * Purely maps the real status string (see @/lib/order-status) to a palette —
 * it never invents or mutates any data.
 */
const STATUS_STYLES: Record<string, string> = {
  PENDING: "border-gold/40 bg-gold/10 text-gold",
  CONFIRMED: "border-brand/25 bg-brand/5 text-brand",
  PROCESSING: "border-brand/25 bg-brand/5 text-brand",
  SHIPPED: "border-brand/40 bg-brand/10 text-brand",
  DELIVERED: "border-success/30 bg-success/10 text-success",
  CANCELLED: "border-danger/30 bg-danger/10 text-danger",
  REJECTED: "border-danger/30 bg-danger/10 text-danger",
  RETURN_REQUESTED: "border-gold/40 bg-gold/10 text-gold",
  RETURNED: "border-line-strong bg-surface-strong text-muted",
  RETURN_REJECTED: "border-danger/30 bg-danger/10 text-danger",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const style =
    STATUS_STYLES[status] ?? "border-line-strong bg-surface text-muted";

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${style} ${className}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
