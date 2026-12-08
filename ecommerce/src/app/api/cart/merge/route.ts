import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import User from "@/models/User";
import { hydrateUserCart } from "@/lib/services/cart.service";

const mergeSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variant: z.string().max(100).optional(),
      quantity: z.number().int().min(1).max(99),
    })
  ),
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
    const parsed = mergeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid cart merge payload." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const userDoc = await User.findById(authUser._id).select("cart");
    if (!userDoc) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    const mergedMap = new Map<
      string,
      { productId: mongoose.Types.ObjectId; variant: string; quantity: number }
    >();

    for (const existing of userDoc.cart ?? []) {
      const pid = String(existing.productId);
      const variant = existing.variant?.trim() || "Default";
      const key = `${pid}::${variant}`;
      mergedMap.set(key, {
        productId: new mongoose.Types.ObjectId(pid),
        variant,
        quantity: existing.quantity,
      });
    }

    for (const guest of parsed.data.items) {
      if (!mongoose.Types.ObjectId.isValid(guest.productId)) continue;
      const variant = guest.variant?.trim() || "Default";
      const key = `${guest.productId}::${variant}`;
      const existing = mergedMap.get(key);
      if (existing) {
        existing.quantity = Math.min(99, existing.quantity + guest.quantity);
      } else {
        mergedMap.set(key, {
          productId: new mongoose.Types.ObjectId(guest.productId),
          variant,
          quantity: guest.quantity,
        });
      }
    }

    const mergedList = Array.from(mergedMap.values());
    userDoc.set("cart", mergedList);
    await userDoc.save();

    const items = await hydrateUserCart(mergedList);
    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error("POST /api/cart/merge failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to merge cart." },
      { status: 500 }
    );
  }
}
