import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import User from "@/models/User";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const updateUserSchema = z.object({
  isBlocked: z.boolean().optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
});

export async function PATCH(request: Request, context: RouteContext) {
  const authUser = await requireAuth();
  if (!authUser) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { success: false, message: "Admin access required." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid user ID." },
        { status: 400 }
      );
    }

    if (id === admin._id) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot block or demote your own admin account.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid user update payload." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const updated = await User.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true }
    )
      .select("_id name email phone role isBlocked createdAt")
      .lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: { ...updated, _id: String(updated._id) },
    });
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update user." },
      { status: 500 }
    );
  }
}
