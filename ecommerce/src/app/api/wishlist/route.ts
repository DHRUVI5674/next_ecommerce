import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import User from "@/models/User";
import Product from "@/models/Product";
import { serializeProduct } from "@/lib/services/product.service";

const toggleSchema = z.object({
  productId: z.string().min(1),
});

export async function GET() {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    await connectToDatabase();
    const userDoc = await User.findById(authUser._id)
      .select("wishlist")
      .lean<{ wishlist?: unknown[] } | null>();

    const ids = (userDoc?.wishlist ?? [])
      .map((id) => String(id))
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    const products = ids.length
      ? await Product.find({ _id: { $in: ids }, isActive: true }).lean()
      : [];

    return NextResponse.json({
      success: true,
      productIds: ids,
      products: products.map((p) =>
        serializeProduct(p as unknown as Parameters<typeof serializeProduct>[0])
      ),
    });
  } catch (error) {
    console.error("GET /api/wishlist failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load wishlist." },
      { status: 500 }
    );
  }
}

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
    const parsed = toggleSchema.safeParse(body);
    if (
      !parsed.success ||
      !mongoose.Types.ObjectId.isValid(parsed.data.productId)
    ) {
      return NextResponse.json(
        { success: false, message: "Valid productId is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const updated = await User.findByIdAndUpdate(
      authUser._id,
      {
        $addToSet: {
          wishlist: new mongoose.Types.ObjectId(parsed.data.productId),
        },
      },
      { new: true }
    )
      .select("wishlist")
      .lean<{ wishlist?: unknown[] } | null>();

    return NextResponse.json({
      success: true,
      productIds: (updated?.wishlist ?? []).map((id) => String(id)),
    });
  } catch (error) {
    console.error("POST /api/wishlist failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to add to wishlist." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = toggleSchema.safeParse(body);
    if (
      !parsed.success ||
      !mongoose.Types.ObjectId.isValid(parsed.data.productId)
    ) {
      return NextResponse.json(
        { success: false, message: "Valid productId is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const updated = await User.findByIdAndUpdate(
      authUser._id,
      {
        $pull: {
          wishlist: new mongoose.Types.ObjectId(parsed.data.productId),
        },
      },
      { new: true }
    )
      .select("wishlist")
      .lean<{ wishlist?: unknown[] } | null>();

    return NextResponse.json({
      success: true,
      productIds: (updated?.wishlist ?? []).map((id) => String(id)),
    });
  } catch (error) {
    console.error("DELETE /api/wishlist failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to remove from wishlist." },
      { status: 500 }
    );
  }
}
