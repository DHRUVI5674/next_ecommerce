import { z } from "zod";

export const productFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters")
      .max(150, "Product name is too long"),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters"),
    price: z
      .string()
      .trim()
      .min(1, "Price is required")
      .refine(
        (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
        "Enter a valid price"
      ),
    discountPrice: z.string().trim().optional(),
    stock: z
      .string()
      .trim()
      .min(1, "Stock is required")
      .refine(
        (value) =>
          Number.isInteger(Number(value)) && Number(value) >= 0,
        "Enter a valid whole number for stock"
      ),
    sku: z.string().trim().max(60, "SKU is too long").optional(),
    category: z
      .string()
      .trim()
      .min(2, "Category is required")
      .max(80, "Category is too long"),
    subCategory: z.string().trim().max(80, "Subcategory is too long").optional(),
    brand: z.string().trim().max(80, "Brand is too long").optional(),
    imagesText: z.string().trim().optional(),
    isFeatured: z.boolean(),
    isActive: z.boolean(),
  })
  .refine(
    (data) =>
      !data.discountPrice ||
      data.discountPrice.trim() === "" ||
      Number(data.discountPrice) < Number(data.price),
    {
      message: "Discount price must be lower than the regular price",
      path: ["discountPrice"],
    }
  );

export type ProductFormInput = z.infer<typeof productFormSchema>;

/** Converts newline/comma separated image URLs into a clean array. */
export function parseImages(imagesText?: string): string[] {
  if (!imagesText) return [];
  return imagesText
    .split(/[\n,]/)
    .map((value) => value.trim())
    .filter(Boolean);
}
