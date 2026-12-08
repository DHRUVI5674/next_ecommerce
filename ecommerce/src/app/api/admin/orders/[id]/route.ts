import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import Order from "@/models/Order";
import { applyStatusChange } from "@/lib/services/order.service";
import { ORDER_STATUSES } from "@/lib/order-status";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const adminOrderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]).optional(),
  trackingNumber: z.string().trim().max(100).optional(),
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
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { success: false, message: "Admin access required." },
      { status: 403 }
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
    const order = await Order.findById(id)
      .populate("user", "name email phone")
      .lean();

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        ...order,
        _id: String(order._id),
      },
    });
  } catch (error) {
    console.error("GET /api/admin/orders/[id] failed:", error);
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
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { success: false, message: "Admin access required." },
      { status: 403 }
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
    const parsed = adminOrderUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid order update payload." },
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

    if (parsed.data.status && parsed.data.status !== order.status) {
      const result = await applyStatusChange({
        order,
        newStatus: parsed.data.status,
        actorId: authUser._id,
        actorRole: "ADMIN",
        reason: parsed.data.note,
      });

      if (!result.ok) {
        return NextResponse.json(
          { success: false, message: result.message },
          { status: 400 }
        );
      }
    }

    if (parsed.data.paymentStatus) {
      order.paymentStatus = parsed.data.paymentStatus;
    }

    if (parsed.data.trackingNumber !== undefined) {
      order.trackingNumber = parsed.data.trackingNumber;
    }

    await order.save();

    return NextResponse.json({
      success: true,
      order: {
        ...order.toObject(),
        _id: String(order._id),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/orders/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update order." },
      { status: 500 }
    );
  }
}
