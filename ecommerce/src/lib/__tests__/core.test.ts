import assert from "node:assert/strict";
import { calculateCartTotals } from "../cart-pricing";
import { canChangeStatus } from "../order-status";
import { hashPassword, verifyPassword, signAuthToken, verifyAuthToken } from "../auth";
import { signupSchema } from "../validations/auth.schema";
import { checkoutSchema } from "../validations/checkout.schema";

async function runTests() {
  // 1. Cart pricing & shipping threshold
  const underThreshold = calculateCartTotals([
    { price: 500, discountPrice: null, quantity: 1 },
  ]);
  assert.equal(underThreshold.subtotal, 500);
  assert.equal(underThreshold.shippingCost, 99);
  assert.equal(underThreshold.total, 599);

  const withDiscountAndFreeShipping = calculateCartTotals([
    { price: 1500, discountPrice: 1200, quantity: 1 },
  ]);
  assert.equal(withDiscountAndFreeShipping.subtotal, 1200);
  assert.equal(withDiscountAndFreeShipping.discount, 300);
  assert.equal(withDiscountAndFreeShipping.shippingCost, 0);
  assert.equal(withDiscountAndFreeShipping.total, 1200);

  // 2. Order status transitions
  assert.equal(canChangeStatus("PENDING", "CONFIRMED"), true);
  assert.equal(canChangeStatus("PENDING", "CANCELLED"), true);
  assert.equal(canChangeStatus("PENDING", "DELIVERED"), false);
  assert.equal(canChangeStatus("DELIVERED", "RETURN_REQUESTED"), true);
  assert.equal(canChangeStatus("CANCELLED", "CONFIRMED"), false);

  // 3. Password hashing & JWT verification
  const hash = await hashPassword("AvoraPass123");
  assert.notEqual(hash, "AvoraPass123");
  assert.equal(await verifyPassword("AvoraPass123", hash), true);
  assert.equal(await verifyPassword("WrongPass123", hash), false);

  const token = await signAuthToken({ userId: "user123", role: "USER" });
  const verified = await verifyAuthToken(token);
  assert.ok(verified);
  assert.equal(verified.sub, "user123");
  assert.equal(verified.role, "USER");
  assert.equal(await verifyAuthToken("invalid.token.value"), null);

  // 4. Validation schemas
  const validSignup = signupSchema.safeParse({
    name: "Test User",
    email: "test@avora.com",
    password: "Password1",
    confirmPassword: "Password1",
  });
  assert.equal(validSignup.success, true);

  const invalidCheckout = checkoutSchema.safeParse({
    fullName: "A",
    phone: "12345",
    addressLine: "123",
    city: "M",
    state: "M",
    pincode: "123",
  });
  assert.equal(invalidCheckout.success, false);

  console.log("All AVORA core unit tests passed!");
}

runTests().catch((err) => {
  console.error("Test suite failed:", err);
  process.exit(1);
});
