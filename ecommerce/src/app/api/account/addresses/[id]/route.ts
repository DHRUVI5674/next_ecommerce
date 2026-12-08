import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import User from "@/models/User";
import { addressSchema } from "@/lib/validations/checkout.schema";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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
        { success: false, message: "Invalid address ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = addressSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid address fields." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const userDoc = await User.findById(authUser._id).select("addresses");
    if (!userDoc) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    const target = userDoc.addresses.find((a) => String(a._id) === id);
    if (!target) {
      return NextResponse.json(
        { success: false, message: "Address not found." },
        { status: 404 }
      );
    }

    if (parsed.data.isDefault) {
      for (const addr of userDoc.addresses) {
        addr.isDefault = false;
      }
      target.isDefault = true;
    }

    if (parsed.data.fullName !== undefined) target.fullName = parsed.data.fullName;
    if (parsed.data.phone !== undefined) target.phone = parsed.data.phone;
    if (parsed.data.addressLine !== undefined)
      target.addressLine = parsed.data.addressLine;
    if (parsed.data.city !== undefined) target.city = parsed.data.city;
    if (parsed.data.state !== undefined) target.state = parsed.data.state;
    if (parsed.data.pincode !== undefined)
      target.postalCode = parsed.data.pincode;
    if (parsed.data.country !== undefined) target.country = parsed.data.country;

    await userDoc.save();

    return NextResponse.json({
      success: true,
      addresses: userDoc.addresses.map((addr) => ({
        _id: String(addr._id),
        fullName: addr.fullName,
        phone: addr.phone,
        addressLine: addr.addressLine,
        city: addr.city,
        state: addr.state,
        postalCode: addr.postalCode,
        country: addr.country,
        isDefault: addr.isDefault,
      })),
    });
  } catch (error) {
    console.error("PATCH /api/account/addresses/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update address." },
      { status: 500 }
    );
  }
}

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
        { success: false, message: "Invalid address ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const userDoc = await User.findById(authUser._id).select("addresses");
    if (!userDoc) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    const remaining = userDoc.addresses.filter((a) => String(a._id) !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0].isDefault = true;
    }

    userDoc.set("addresses", remaining);
    await userDoc.save();

    return NextResponse.json({
      success: true,
      addresses: userDoc.addresses.map((addr) => ({
        _id: String(addr._id),
        fullName: addr.fullName,
        phone: addr.phone,
        addressLine: addr.addressLine,
        city: addr.city,
        state: addr.state,
        postalCode: addr.postalCode,
        country: addr.country,
        isDefault: addr.isDefault,
      })),
    });
  } catch (error) {
    console.error("DELETE /api/account/addresses/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete address." },
      { status: 500 }
    );
  }
}
