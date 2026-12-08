import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { serializeProduct } from "@/lib/services/product.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  description: z.string().trim().min(5).optional(),
  price: z.coerce.number().min(0).optional(),
  discountPrice: z.coerce.number().min(0).nullable().optional(),
  stock: z.coerce.number().int().min(0).optional(),
  sku: z.string().trim().max(60).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  subCategory: z.string().trim().max(80).optional(),
  brand: z.string().trim().max(80).optional(),
  images: z.array(z.string().trim()).optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

async function authorizeAdmin() {
  const authUser = await requireAuth();
  if (!authUser) {
    return {
      error: NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      ),
    };
  }
  if (!(await requireAdmin())) {
    return {
      error: NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      ),
    };
  }
  return { error: null };
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await authorizeAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const product = await Product.findById(id).lean();
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product: serializeProduct(
        product as unknown as Parameters<typeof serializeProduct>[0]
      ),
    });
  } catch (error) {
    console.error("GET /api/admin/products/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load product." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await authorizeAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid product update data." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product: serializeProduct(
        updated as unknown as Parameters<typeof serializeProduct>[0]
      ),
    });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await authorizeAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Soft delete products that appear in any order so historical
    // order snapshots and reporting stay intact.
    const referencedInOrders = await Order.exists({
      "items.productId": new mongoose.Types.ObjectId(id),
    });

    if (referencedInOrders) {
      const updated = await Product.findByIdAndUpdate(
        id,
        { $set: { isActive: false, isFeatured: false } },
        { new: true }
      ).lean();

      if (!updated) {
        return NextResponse.json(
          { success: false, message: "Product not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        softDeleted: true,
        message:
          "Product has order history and was deactivated instead of deleted.",
      });
    }

    const deleted = await Product.findByIdAndDelete(id).select("_id");
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      softDeleted: false,
      message: "Product deleted.",
    });
  } catch (error) {
    console.error("DELETE /api/admin/products/[id] failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete product." },
      { status: 500 }
    );
  }
}
