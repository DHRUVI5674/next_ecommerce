import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import User from "@/models/User";
import { hydrateUserCart } from "@/lib/services/cart.service";

const cartSyncSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variant: z.string().max(100).optional(),
      quantity: z.number().int().min(1).max(99),
    })
  ),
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
      .select("cart")
      .lean<{
        cart?: { productId: unknown; variant?: string; quantity: number }[];
      } | null>();

    const items = await hydrateUserCart(userDoc?.cart ?? []);
    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error("GET /api/cart failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load cart." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = cartSyncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid cart items." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const cleanInput = parsed.data.items
      .filter((i) => mongoose.Types.ObjectId.isValid(i.productId))
      .map((i) => ({
        productId: new mongoose.Types.ObjectId(i.productId),
        variant: i.variant?.trim() || "Default",
        quantity: i.quantity,
      }));

    await User.findByIdAndUpdate(authUser._id, {
      $set: { cart: cleanInput },
    });

    const items = await hydrateUserCart(cleanInput);
    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error("PUT /api/cart failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update cart." },
      { status: 500 }
    );
  }
}
