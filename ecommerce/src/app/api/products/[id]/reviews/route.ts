import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Review from "@/models/Review";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/products/[id]/reviews
 * Returns the newest-first review list plus an aggregate summary for a product.
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const reviews = await Review.find({ product: id })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .lean();

    const distribution: Record<number, number> = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    };
    let sum = 0;

    const serialized = reviews.map((r) => {
      sum += r.rating;
      distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;

      const populatedUser =
        r.user && typeof r.user === "object"
          ? (r.user as { _id?: unknown; name?: string })
          : null;

      return {
        _id: String(r._id),
        rating: r.rating,
        title: r.title ?? "",
        comment: r.comment,
        isVerifiedPurchase: Boolean(r.isVerifiedPurchase),
        createdAt: r.createdAt,
        userName: populatedUser?.name ?? "AVORA Customer",
        userId: populatedUser?._id
          ? String(populatedUser._id)
          : String(r.user),
      };
    });

    return NextResponse.json({
      success: true,
      reviews: serialized,
      averageRating:
        reviews.length > 0 ? Number((sum / reviews.length).toFixed(1)) : 0,
      totalReviews: reviews.length,
      distribution,
    });
  } catch (error) {
    console.error("GET /api/products/[id]/reviews failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load reviews." },
      { status: 500 }
    );
  }
}
