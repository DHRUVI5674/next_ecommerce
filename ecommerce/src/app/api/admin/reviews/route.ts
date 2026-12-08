import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import Review from "@/models/Review";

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
    await connectToDatabase();
    const reviews = await Review.find({})
      .populate("user", "name email")
      .populate("product", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      reviews: reviews.map((r) => ({
        ...r,
        _id: String(r._id),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/reviews failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load reviews." },
      { status: 500 }
    );
  }
}
