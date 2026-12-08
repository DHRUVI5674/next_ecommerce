import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import User from "@/models/User";
import { hashPassword, requireAuth, verifyPassword } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations/auth.schema";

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
    const parsed = changePasswordSchema.safeParse(body);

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
    const userDoc = await User.findById(authUser._id).select("+password");

    if (!userDoc || !userDoc.password) {
      return NextResponse.json(
        { success: false, message: "User account not found." },
        { status: 404 }
      );
    }

    const matches = await verifyPassword(
      parsed.data.currentPassword,
      userDoc.password
    );
    if (!matches) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 400 }
      );
    }

    userDoc.password = await hashPassword(parsed.data.newPassword);
    await userDoc.save();

    return NextResponse.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("POST /api/auth/change-password failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update password." },
      { status: 500 }
    );
  }
}
