import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { getAdminStats, getAdminRevenueSeries } from "@/lib/services/stats.service";

export async function GET() {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { success: false, message: "Admin access required." },
      { status: 403 }
    );
  }

  try {
    await connectToDatabase();

    const [stats, revenueSeries, lowStockProducts, recentOrders, bestSellingProducts, categoryPerformance] =
      await Promise.all([
        getAdminStats(),
        getAdminRevenueSeries(14),
        Product.find({ isActive: true, stock: { $lte: 5 } })
          .select("_id name stock category price")
          .sort({ stock: 1 })
          .limit(8)
          .lean(),
        Order.find({})
          .sort({ createdAt: -1 })
          .limit(8)
          .populate("user", "name email")
          .lean(),
        Product.find({ isActive: true })
          .sort({ soldCount: -1 })
          .limit(5)
          .select("_id name soldCount price stock category")
          .lean(),
        Product.aggregate<{
          _id: string;
          productCount: number;
          totalSold: number;
        }>([
          { $match: { isActive: true } },
          {
            $group: {
              _id: "$category",
              productCount: { $sum: 1 },
              totalSold: { $sum: "$soldCount" },
            },
          },
          { $sort: { totalSold: -1 } },
        ]),
      ]);

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue: stats.revenue.total,
        totalOrders: stats.orders.total,
        pendingOrders: stats.orders.pending,
        totalProducts: stats.totalProducts,
        totalCustomers: stats.totalCustomers,
      },
      orders: stats.orders,
      revenue: stats.revenue,
      revenueSeries,
      lowStockProducts: lowStockProducts.map((p) => ({
        ...p,
        _id: String(p._id),
      })),
      recentOrders: recentOrders.map((o) => ({
        ...o,
        _id: String(o._id),
      })),
      bestSellingProducts: bestSellingProducts.map((p) => ({
        ...p,
        _id: String(p._id),
      })),
      categoryPerformance,
    });
  } catch (error) {
    console.error("GET /api/admin/overview failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load admin overview." },
      { status: 500 }
    );
  }
}
