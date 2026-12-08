import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import Product from "@/models/Product";
import { serializeProduct, toSlug } from "@/lib/services/product.service";

const productSchema = z.object({
  name: z.string().trim().min(2).max(150),
  slug: z.string().trim().optional(),
  description: z.string().trim().min(5),
  price: z.coerce.number().min(0),
  discountPrice: z.coerce.number().min(0).nullable().optional(),
  stock: z.coerce.number().int().min(0),
  sku: z.string().trim().max(60).optional().default(""),
  category: z.string().trim().min(2).max(80),
  subCategory: z.string().trim().max(80).optional().default(""),
  brand: z.string().trim().max(80).optional().default(""),
  images: z.array(z.string().trim()).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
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
    const docs = await Product.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      success: true,
      products: docs.map((d) =>
        serializeProduct(d as unknown as Parameters<typeof serializeProduct>[0])
      ),
    });
  } catch (error) {
    console.error("GET /api/admin/products failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load products." },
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
    const parsed = productSchema.safeParse(body);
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
    const baseSlug = toSlug(parsed.data.slug || parsed.data.name);
    const existingSlug = await Product.findOne({ slug: baseSlug }).select("_id");
    const finalSlug = existingSlug
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const created = await Product.create({
      ...parsed.data,
      slug: finalSlug,
      images:
        parsed.data.images.length > 0
          ? parsed.data.images
          : ["/images/placeholder.svg"],
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created.",
        product: serializeProduct(
          created.toObject() as unknown as Parameters<typeof serializeProduct>[0]
        ),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/products failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to create product." },
      { status: 500 }
    );
  }
}
