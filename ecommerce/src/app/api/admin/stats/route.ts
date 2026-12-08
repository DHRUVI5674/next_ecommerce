import { NextResponse } from "next/server";
import { requireAdmin, requireAuth } from "@/lib/auth";
import { getAdminStats, getAdminRevenueSeries } from "@/lib/services/stats.service";

export async function GET() {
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
    const [stats, revenueSeries] = await Promise.all([
      getAdminStats(),
      getAdminRevenueSeries(14),
    ]);

    return NextResponse.json({
      success: true,
      ...stats,
      revenueSeries,
    });
  } catch (error) {
    console.error("GET /api/admin/stats failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load admin statistics." },
      { status: 500 }
    );
  }
}
