import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import User from "@/models/User";
import { addressSchema } from "@/lib/validations/checkout.schema";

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
      .select("addresses")
      .lean<{ addresses?: Record<string, unknown>[] } | null>();

    return NextResponse.json({
      success: true,
      addresses: (userDoc?.addresses ?? []).map((addr) => ({
        ...addr,
        _id: String(addr._id),
      })),
    });
  } catch (error) {
    console.error("GET /api/account/addresses failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load addresses." },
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
    const parsed = addressSchema.safeParse(body);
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

    await connectToDatabase();
    const userDoc = await User.findById(authUser._id).select("addresses");
    if (!userDoc) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    const shouldBeDefault =
      parsed.data.isDefault || (userDoc.addresses?.length ?? 0) === 0;

    if (shouldBeDefault) {
      for (const addr of userDoc.addresses ?? []) {
        addr.isDefault = false;
      }
    }

    userDoc.addresses.push({
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      addressLine: parsed.data.addressLine,
      city: parsed.data.city,
      state: parsed.data.state,
      postalCode: parsed.data.pincode,
      country: parsed.data.country || "India",
      isDefault: shouldBeDefault,
    });

    await userDoc.save();

    return NextResponse.json(
      {
        success: true,
        message: "Address saved.",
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
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/account/addresses failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to save address." },
      { status: 500 }
    );
  }
}
