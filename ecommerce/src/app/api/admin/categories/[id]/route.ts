import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import Category from "@/models/Category";
import Product from "@/models/Product";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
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
        { success: false, message: "Invalid category ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json(
        { success: false, message: "Category not found." },
        { status: 404 }
      );
    }

    const productCount = await Product.countDocuments({
      category: new RegExp(`^${category.name}$`, "i"),
    });
    if (productCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot delete "${category.name}" while ${productCount} product(s) still belong to it.`,
        },
        { status: 409 }
      );
    }

    await category.deleteOne();
    return NextResponse.json({
      success: true,
      message: "Category deleted.",
    });
  } catch (error) {
    console.error("DELETE /api/admin/categories/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete category." },
      { status: 500 }
    );
  }
}
