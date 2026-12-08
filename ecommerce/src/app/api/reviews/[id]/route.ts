import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Review from "@/models/Review";
import Product from "@/models/Product";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid review ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const review = await Review.findById(id);
    if (!review) {
      return NextResponse.json(
        { success: false, message: "Review not found." },
        { status: 404 }
      );
    }

    if (String(review.user) !== authUser._id && authUser.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Forbidden." },
        { status: 403 }
      );
    }

    const productId = String(review.product);
    await review.deleteOne();

    const stats = await Review.aggregate<{
      _id: unknown;
      avgRating: number;
      count: number;
    }>([
      { $match: { product: new mongoose.Types.ObjectId(productId) } },
      {
        $group: {
          _id: "$product",
          avgRating: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    await Product.findByIdAndUpdate(productId, {
      $set: {
        rating: stats[0]?.avgRating ? Number(stats[0].avgRating.toFixed(1)) : 0,
        numReviews: stats[0]?.count ?? 0,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Review deleted.",
    });
  } catch (error) {
    console.error("DELETE /api/reviews/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete review." },
      { status: 500 }
    );
  }
}
