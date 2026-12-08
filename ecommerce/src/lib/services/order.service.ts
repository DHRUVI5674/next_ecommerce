import mongoose, { type HydratedDocument } from "mongoose";
import Order, { type OrderDocument } from "@/models/Order";
import Product from "@/models/Product";
import { canChangeStatus } from "@/lib/order-status";
import { recordRevenueForStatus } from "@/lib/services/revenue.service";

type OrderDoc = HydratedDocument<OrderDocument>;

export type ActorRole = "USER" | "ADMIN";

/** Statuses a customer is allowed to trigger themselves. */
const CUSTOMER_ALLOWED_STATUSES = ["CANCELLED", "RETURN_REQUESTED"] as const;

/** Statuses that release reserved stock back to the catalog. */
const RESTOCK_STATUSES = ["CANCELLED", "REJECTED", "RETURNED"] as const;

const RETURN_WINDOW_DAYS = 7;

export interface StatusChangeInput {
  order: OrderDoc;
  newStatus: string;
  actorId: string;
  actorRole: ActorRole;
  reason?: string;
}

export type StatusChangeResult =
  | { ok: true }
  | { ok: false; message: string };

/**
 * Applies a validated order status transition. Centralises the rules so the
 * customer and admin endpoints behave identically:
 *  - invalid transitions are rejected
 *  - stock is restored on CANCELLED / REJECTED / RETURNED
 *  - deliveredAt is stamped on DELIVERED
 *  - the revenue ledger is updated on DELIVERED / RETURNED
 *  - a full history entry is appended
 * The caller is responsible for persisting the document afterwards.
 */
export async function applyStatusChange(
  input: StatusChangeInput
): Promise<StatusChangeResult> {
  const { order, newStatus, actorId, actorRole, reason } = input;
  const previousStatus = order.status;

  if (newStatus === previousStatus) {
    return { ok: false, message: `Order is already ${newStatus}.` };
  }

  if (!canChangeStatus(previousStatus, newStatus)) {
    return {
      ok: false,
      message: `Invalid status transition from ${previousStatus} to ${newStatus}.`,
    };
  }

  if (
    actorRole === "USER" &&
    !CUSTOMER_ALLOWED_STATUSES.includes(
      newStatus as (typeof CUSTOMER_ALLOWED_STATUSES)[number]
    )
  ) {
    return { ok: false, message: "You are not allowed to perform this action." };
  }

  // Customers may only request a return within 7 days of delivery.
  if (actorRole === "USER" && newStatus === "RETURN_REQUESTED") {
    const deliveredAt = order.deliveredAt ? new Date(order.deliveredAt) : null;
    if (deliveredAt) {
      const daysSinceDelivery =
        (Date.now() - deliveredAt.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceDelivery > RETURN_WINDOW_DAYS) {
        return {
          ok: false,
          message: `Returns are only accepted within ${RETURN_WINDOW_DAYS} days of delivery.`,
        };
      }
    }
  }

  order.status = newStatus as OrderDocument["status"];

  const restock =
    RESTOCK_STATUSES.includes(
      newStatus as (typeof RESTOCK_STATUSES)[number]
    ) &&
    !RESTOCK_STATUSES.includes(
      previousStatus as (typeof RESTOCK_STATUSES)[number]
    );

  if (restock) {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      }).catch(() => undefined);
    }
  }

  if (newStatus === "DELIVERED") {
    order.deliveredAt = new Date();
    if (order.paymentMethod === "COD") {
      order.paymentStatus = "PAID";
    }
  }

  order.statusHistory.push({
    status: newStatus,
    note: reason?.trim() || `Status updated to ${newStatus}`,
    changedBy: new mongoose.Types.ObjectId(actorId),
    changedByRole: actorRole,
    updatedAt: new Date(),
  });

  await recordRevenueForStatus(order._id, order.total, newStatus);

  return { ok: true };
}

export async function findOrderById(id: string): Promise<OrderDoc | null> {
  return Order.findById(id);
}
