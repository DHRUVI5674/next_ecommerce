import connectToDatabase from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import {
  getRevenueSeries,
  getRevenueSummary,
  type RevenuePoint,
  type RevenueSummary,
} from "@/lib/services/revenue.service";

export interface OrderStatusCounts {
  total: number;
  pending: number;
  confirmed: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  rejected: number;
  returnRequested: number;
  returned: number;
}

export interface AdminStats {
  orders: OrderStatusCounts;
  revenue: RevenueSummary;
  totalProducts: number;
  lowStockCount: number;
  totalCustomers: number;
}

/** Aggregated order counts by status — never loads full orders into memory. */
export async function getOrderStatusCounts(): Promise<OrderStatusCounts> {
  const groups = await Order.aggregate<{ _id: string; count: number }>([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const byStatus = new Map(groups.map((g) => [g._id, g.count]));
  const get = (status: string) => byStatus.get(status) ?? 0;

  const counts: OrderStatusCounts = {
    total: groups.reduce((sum, g) => sum + g.count, 0),
    pending: get("PENDING"),
    confirmed: get("CONFIRMED") + get("PROCESSING"),
    shipped: get("SHIPPED"),
    delivered: get("DELIVERED"),
    cancelled: get("CANCELLED"),
    rejected: get("REJECTED"),
    returnRequested: get("RETURN_REQUESTED"),
    returned: get("RETURNED"),
  };

  return counts;
}

export async function getAdminStats(): Promise<AdminStats> {
  await connectToDatabase();

  const [orders, revenue, totalProducts, lowStockCount, totalCustomers] =
    await Promise.all([
      getOrderStatusCounts(),
      getRevenueSummary(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, stock: { $lte: 5 } }),
      User.countDocuments({ role: "USER" }),
    ]);

  return {
    orders,
    revenue,
    totalProducts,
    lowStockCount,
    totalCustomers,
  };
}

export async function getAdminRevenueSeries(days = 14): Promise<RevenuePoint[]> {
  return getRevenueSeries(days);
}
