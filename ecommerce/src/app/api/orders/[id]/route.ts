import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Order from "@/models/Order";
import { applyStatusChange } from "@/lib/services/order.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const customerActionSchema = z.object({
  status: z.enum(["CANCELLED", "RETURN_REQUESTED"]),
  note: z.string().trim().max(300).optional(),
});

export async function GET(_request: Request, context: RouteContext) {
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
        { success: false, message: "Invalid order ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const order = await Order.findById(id).lean();
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    if (
      String(order.user) !== authUser._id &&
      authUser.role !== "ADMIN"
    ) {
      return NextResponse.json(
        { success: false, message: "Forbidden." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        ...order,
        _id: String(order._id),
        user: String(order.user),
      },
    });
  } catch (error) {
    console.error("GET /api/orders/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load order." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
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
        { success: false, message: "Invalid order ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = customerActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid order status request." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    if (String(order.user) !== authUser._id && authUser.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Forbidden." },
        { status: 403 }
      );
    }

    const result = await applyStatusChange({
      order,
      newStatus: parsed.data.status,
      actorId: authUser._id,
      actorRole: authUser.role === "ADMIN" ? "ADMIN" : "USER",
      reason: parsed.data.note,
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: 400 }
      );
    }

    await order.save();

    return NextResponse.json({
      success: true,
      message: `Order updated to ${parsed.data.status}.`,
      order: {
        ...order.toObject(),
        _id: String(order._id),
        user: String(order.user),
      },
    });
  } catch (error) {
    console.error("PATCH /api/orders/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update order." },
      { status: 500 }
    );
  }
}
