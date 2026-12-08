import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import Category from "@/models/Category";
import { toSlug } from "@/lib/services/product.service";

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional().default(""),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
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
    await connectToDatabase();
    const categories = await Category.find({}).sort({ name: 1 }).lean();
    return NextResponse.json({
      success: true,
      categories: categories.map((c) => ({ ...c, _id: String(c._id) })),
    });
  } catch (error) {
    console.error("GET /api/admin/categories failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load categories." },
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
  if (!(await requireAdmin())) {
    return NextResponse.json(
      { success: false, message: "Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid category data." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const slug = toSlug(parsed.data.name);
    const existing = await Category.findOne({ slug }).select("_id");
    if (existing) {
      return NextResponse.json(
        { success: false, message: "Category already exists." },
        { status: 409 }
      );
    }

    const created = await Category.create({
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      isActive: parsed.data.isActive,
    });

    return NextResponse.json(
      {
        success: true,
        category: { ...created.toObject(), _id: String(created._id) },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/categories failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to create category." },
      { status: 500 }
    );
  }
}
