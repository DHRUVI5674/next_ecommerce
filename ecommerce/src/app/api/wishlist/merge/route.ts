import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import User from "@/models/User";

const mergeWishlistSchema = z.object({
  productIds: z.array(z.string()),
});

export async function POST(request: Request) {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = mergeWishlistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid wishlist payload." },
        { status: 400 }
      );
    }

    const validIds = parsed.data.productIds
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    await connectToDatabase();

    const updated = await User.findByIdAndUpdate(
      authUser._id,
      validIds.length > 0 ? { $addToSet: { wishlist: { $each: validIds } } } : {},
      { new: true }
    )
      .select("wishlist")
      .lean<{ wishlist?: unknown[] } | null>();

    return NextResponse.json({
      success: true,
      productIds: (updated?.wishlist ?? []).map((id) => String(id)),
    });
  } catch (error) {
    console.error("POST /api/wishlist/merge failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to merge wishlist." },
      { status: 500 }
    );
  }
}
