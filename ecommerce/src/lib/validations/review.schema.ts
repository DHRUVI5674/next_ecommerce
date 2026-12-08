import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(""),
  comment: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters")
    .max(1500, "Review is too long"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
