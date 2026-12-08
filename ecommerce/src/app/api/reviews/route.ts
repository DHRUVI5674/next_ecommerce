import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Review from "@/models/Review";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { reviewSchema } from "@/lib/validations/review.schema";

async function syncProductRating(productId: string) {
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

  const avg = stats[0]?.avgRating ? Number(stats[0].avgRating.toFixed(1)) : 0;
  const count = stats[0]?.count ?? 0;

  await Product.findByIdAndUpdate(productId, {
    $set: { rating: avg, numReviews: count },
  });
}

export async function GET(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get("productId") || "";
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return NextResponse.json(
      { success: false, message: "Valid productId is required." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();
    const reviews = await Review.find({ product: productId })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .lean();

    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;

    for (const r of reviews) {
      sum += r.rating;
      distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;
    }

    return NextResponse.json({
      success: true,
      reviews: reviews.map((r) => ({
        _id: String(r._id),
        rating: r.rating,
        title: r.title ?? "",
        comment: r.comment,
        isVerifiedPurchase: Boolean(r.isVerifiedPurchase),
        createdAt: r.createdAt,
        userName:
          r.user && typeof r.user === "object" && "name" in r.user
            ? String((r.user as { name: string }).name)
            : "AVORA Customer",
        userId:
          r.user && typeof r.user === "object" && "_id" in r.user
            ? String((r.user as { _id: unknown })._id)
            : String(r.user),
      })),
      averageRating:
        reviews.length > 0 ? Number((sum / reviews.length).toFixed(1)) : 0,
      totalReviews: reviews.length,
      distribution,
    });
  } catch (error) {
    console.error("GET /api/reviews failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load reviews." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Please sign in to submit a review." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { productId, rating, title, comment } = parsed.data;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Only customers whose order containing this product has been DELIVERED
    // may submit a review (verified purchase).
    const verifiedOrder = await Order.findOne({
      user: authUser._id,
      "items.productId": productId,
      status: "DELIVERED",
    })
      .select("_id")
      .lean();

    if (!verifiedOrder) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only customers with a delivered order for this product can submit a review.",
        },
        { status: 403 }
      );
    }

    const existing = await Review.findOne({
      user: authUser._id,
      product: productId,
    }).select("_id");

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: "You have already reviewed this product.",
        },
        { status: 409 }
      );
    }

    const created = await Review.create({
      user: new mongoose.Types.ObjectId(authUser._id),
      product: new mongoose.Types.ObjectId(productId),
      rating,
      title,
      comment,
      isVerifiedPurchase: true,
    });

    await syncProductRating(productId);

    return NextResponse.json(
      {
        success: true,
        message: "Review submitted.",
        review: {
          ...created.toObject(),
          _id: String(created._id),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reviews failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to submit review." },
      { status: 500 }
    );
  }
}
