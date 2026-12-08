import crypto from "crypto";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import { placeOrderSchema } from "@/lib/validations/checkout.schema";
import { calculateCartTotals } from "@/lib/cart-pricing";
import { getEffectivePrice } from "@/lib/services/product.service";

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
    const orders = await Order.find({ user: authUser._id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      orders: orders.map((o) => ({
        ...o,
        _id: String(o._id),
        user: String(o.user),
      })),
    });
  } catch (error) {
    console.error("GET /api/orders failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load orders." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Please sign in to place an order." },
      { status: 401 }
    );
  }

  const decremented: { productId: string; quantity: number }[] = [];

  try {
    const body = await request.json();
    const parsed = placeOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid checkout details.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    if (parsed.data.idempotencyKey) {
      const existingOrder = await Order.findOne({
        idempotencyKey: parsed.data.idempotencyKey,
        user: authUser._id,
      }).lean();

      if (existingOrder) {
        return NextResponse.json({
          success: true,
          message: "Order already placed.",
          order: {
            ...existingOrder,
            _id: String(existingOrder._id),
            user: String(existingOrder.user),
          },
        });
      }
    }

    const orderItems: {
      productId: mongoose.Types.ObjectId;
      name: string;
      slug: string;
      image: string;
      price: number;
      quantity: number;
      variant: string;
    }[] = [];
    const pricingInputs: {
      price: number;
      discountPrice?: number | null;
      quantity: number;
    }[] = [];

    for (const reqItem of parsed.data.items) {
      if (!mongoose.Types.ObjectId.isValid(reqItem.productId)) {
        throw new Error("INVALID_PRODUCT");
      }

      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: reqItem.productId,
          isActive: true,
          stock: { $gte: reqItem.quantity },
        },
        {
          $inc: {
            stock: -reqItem.quantity,
            soldCount: reqItem.quantity,
          },
        },
        { new: true }
      ).lean<{
        _id: unknown;
        name: string;
        slug?: string;
        images?: string[];
        price: number;
        discountPrice?: number | null;
      } | null>();

      if (!updatedProduct) {
        throw new Error("OUT_OF_STOCK");
      }

      decremented.push({
        productId: reqItem.productId,
        quantity: reqItem.quantity,
      });

      const effectivePrice = getEffectivePrice(updatedProduct);
      orderItems.push({
        productId: new mongoose.Types.ObjectId(reqItem.productId),
        name: updatedProduct.name,
        slug: updatedProduct.slug ?? "",
        image: updatedProduct.images?.[0] || "/images/placeholder.svg",
        price: effectivePrice,
        quantity: reqItem.quantity,
        variant: reqItem.variant?.trim() || "Default",
      });

      pricingInputs.push({
        price: updatedProduct.price,
        discountPrice: updatedProduct.discountPrice,
        quantity: reqItem.quantity,
      });
    }

    const totals = calculateCartTotals(pricingInputs);
    const orderNumber = `AVR-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const addr = parsed.data.shippingAddress;
    const order = await Order.create({
      orderNumber,
      user: new mongoose.Types.ObjectId(authUser._id),
      items: orderItems,
      shippingAddress: {
        fullName: addr.fullName,
        phone: addr.phone,
        addressLine: addr.addressLine,
        city: addr.city,
        state: addr.state,
        postalCode: addr.pincode,
        country: addr.country || "India",
      },
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingCost: totals.shippingCost,
      total: totals.total,
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          note: "Order placed via Cash on Delivery",
          updatedAt: new Date(),
        },
      ],
      idempotencyKey: parsed.data.idempotencyKey,
    });

    await User.findByIdAndUpdate(authUser._id, {
      $set: { cart: [] },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully.",
        order: {
          ...order.toObject(),
          _id: String(order._id),
          user: String(order.user),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    // Rollback any stock decrements if a later item failed
    for (const item of decremented) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      }).catch(() => undefined);
    }

    if (error instanceof Error && error.message === "OUT_OF_STOCK") {
      return NextResponse.json(
        {
          success: false,
          message:
            "One or more items in your cart are out of stock or exceed available quantity.",
        },
        { status: 409 }
      );
    }

    if (error instanceof Error && error.message === "INVALID_PRODUCT") {
      return NextResponse.json(
        { success: false, message: "Invalid product in cart." },
        { status: 400 }
      );
    }

    console.error("POST /api/orders failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to place order right now." },
      { status: 500 }
    );
  }
}
