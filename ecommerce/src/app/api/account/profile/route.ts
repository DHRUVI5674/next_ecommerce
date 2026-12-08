import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import User from "@/models/User";
import { profileUpdateSchema } from "@/lib/validations/auth.schema";

export async function GET() {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    success: true,
    user: authUser,
  });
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
    const parsed = profileUpdateSchema.safeParse(body);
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
    const updated = await User.findByIdAndUpdate(
      authUser._id,
      {
        $set: {
          name: parsed.data.name,
          phone: parsed.data.phone,
        },
      },
      { new: true }
    )
      .select("_id name email phone role isBlocked")
      .lean<{
        _id: unknown;
        name: string;
        email: string;
        phone?: string;
        role: "USER" | "ADMIN";
        isBlocked?: boolean;
      } | null>();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        _id: String(updated._id),
        name: updated.name,
        email: updated.email,
        phone: updated.phone ?? "",
        role: updated.role,
        isBlocked: Boolean(updated.isBlocked),
      },
    });
  } catch (error) {
    console.error("PUT /api/account/profile failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update profile." },
      { status: 500 }
    );
  }
}
