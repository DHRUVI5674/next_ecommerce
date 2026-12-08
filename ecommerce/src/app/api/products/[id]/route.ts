import { NextResponse } from "next/server";
import { getProductByIdOrSlug } from "@/lib/services/product.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductByIdOrSlug(id);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("GET /api/products/[id] failed:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch product details",
      },
      { status: 500 }
    );
  }
}
