import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, "Name is required"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  addressLine: z.string().trim().min(5, "Address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  country: z.string().trim().min(2).default("India"),
});

export const addressSchema = checkoutSchema.extend({
  isDefault: z.boolean().optional().default(false),
});

export const placeOrderSchema = z.object({
  shippingAddress: checkoutSchema,
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variant: z.string().max(100).optional(),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, "Your cart is empty"),
  paymentMethod: z.literal("COD").default("COD"),
  idempotencyKey: z.string().min(8).max(120).optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;
