import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import User from "@/models/User";

export async function GET(request: NextRequest) {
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
    if (search.trim()) {
      const safe = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );
      filter.$or = [{ name: safe }, { email: safe }];
    }

    const users = await User.find(filter)
      .select("_id name email phone role isBlocked createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      users: users.map((u) => ({
        ...u,
        _id: String(u._id),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/users failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load users." },
      { status: 500 }
    );
  }
}
