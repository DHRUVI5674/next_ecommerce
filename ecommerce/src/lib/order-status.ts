export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const allowedTransitions: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "PROCESSING", "REJECTED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "SHIPPED", "REJECTED", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED", "RETURN_REJECTED"],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export function canChangeStatus(
  currentStatus: string,
  newStatus: string
): boolean {
  return allowedTransitions[currentStatus]?.includes(newStatus) ?? false;
}
