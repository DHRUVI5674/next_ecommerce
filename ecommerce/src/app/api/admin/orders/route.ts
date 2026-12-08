import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import Order from "@/models/Order";

export async function GET(request: NextRequest) {
  const statusFilter = request.nextUrl.searchParams.get("status") || "";
  const search = request.nextUrl.searchParams.get("search") || "";

  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { success: false, message: "Admin access required." },
      { status: 403 }
    );
  }

  try {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};
    if (statusFilter) filter.status = statusFilter;
    if (search.trim()) {
      filter.orderNumber = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate("user", "name email")
      .lean();

    return NextResponse.json({
      success: true,
      orders: orders.map((o) => ({
        ...o,
        _id: String(o._id),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/orders failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load orders." },
      { status: 500 }
    );
  }
}
