interface OrderStatusBadgeProps {
  status: string;
  className?: string;
}

/**
 * Presentation-only mapping of the real order statuses defined in
 * `@/lib/order-status` to a human label and a restrained brand tone.
 */
const STATUS_META: Record<string, { label: string; tone: string }> = {
  PENDING: { label: "Pending", tone: "border-gold/40 bg-gold/10 text-gold" },
  CONFIRMED: { label: "Confirmed", tone: "border-brand/25 bg-brand/5 text-brand" },
  PROCESSING: { label: "Processing", tone: "border-brand/25 bg-brand/5 text-brand" },
  SHIPPED: { label: "Shipped", tone: "border-brand/25 bg-brand/5 text-brand" },
  DELIVERED: { label: "Delivered", tone: "border-success/30 bg-success/10 text-success" },
  CANCELLED: { label: "Cancelled", tone: "border-line-strong bg-surface text-muted" },
  REJECTED: { label: "Rejected", tone: "border-danger/30 bg-danger/10 text-danger" },
  RETURN_REQUESTED: {
    label: "Return Requested",
    tone: "border-gold/40 bg-gold/10 text-gold",
  },
  RETURNED: { label: "Returned", tone: "border-line-strong bg-surface text-muted" },
  RETURN_REJECTED: {
    label: "Return Rejected",
    tone: "border-danger/30 bg-danger/10 text-danger",
  },
};

function humanize(status: string): string {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function OrderStatusBadge({
  status,
  className = "",
}: OrderStatusBadgeProps) {
  const meta = STATUS_META[status];
  const label = meta?.label ?? humanize(status);
  const tone = meta?.tone ?? "border-line-strong bg-surface text-muted";

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${tone} ${className}`}
    >
      {label}
    </span>
  );
}
