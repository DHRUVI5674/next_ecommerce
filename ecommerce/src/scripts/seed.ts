import fs from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectToDatabase from "../lib/db";
import Product from "../models/Product";
import Category from "../models/Category";
import User from "../models/User";
import { seedProductsData } from "./seed-data";

// Load .env.local / .env so the standalone script shares the app's config.
loadEnvConfig(process.cwd());

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const ADMIN_EMAIL = (process.env.SEED_ADMIN_EMAIL || "admin@avora.com")
  .trim()
  .toLowerCase();
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";

const CUSTOMER_EMAIL = (process.env.SEED_CUSTOMER_EMAIL || "customer@avora.com")
  .trim()
  .toLowerCase();
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD || "Customer@12345";

async function seedProducts(): Promise<void> {
  // Idempotent upsert by slug so re-running never creates duplicates.
  const productsDir = path.join(process.cwd(), "public", "images", "products");
  const result = await Product.bulkWrite(
    seedProductsData.map((product) => {
      const localFile = `${product.slug}.jpg`;
      const images = fs.existsSync(path.join(productsDir, localFile))
        ? [`/images/products/${localFile}`]
        : product.images;
      return {
        updateOne: {
          filter: { slug: product.slug },
          update: { $set: { ...product, images } },
          upsert: true,
        },
      };
    })
  );

  console.log(
    `Products: ${result.upsertedCount} inserted, ${result.modifiedCount} updated, ${seedProductsData.length} total.`
  );
}

async function seedCategories(): Promise<void> {
  const names = Array.from(
    new Set(seedProductsData.map((p) => p.category.trim()))
  ).filter(Boolean);

  await Category.bulkWrite(
    names.map((name) => ({
      updateOne: {
        filter: { slug: toSlug(name) },
        update: {
          $set: { name, slug: toSlug(name), isActive: true },
        },
        upsert: true,
      },
    }))
  );

  console.log(`Categories: ${names.length} synced.`);
}

async function ensureUser(
  email: string,
  password: string,
  role: "USER" | "ADMIN",
  name: string
): Promise<void> {
  const existing = await User.findOne({ email }).select("_id password role");

  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ name, email, password: passwordHash, role });
    console.log(`Created ${role} account: ${email}`);
    return;
  }

  // Promote/repair the role and backfill a password only when missing.
  const patch: Record<string, unknown> = {};
  if (existing.role !== role) patch.role = role;
  if (!existing.password) patch.password = await bcrypt.hash(password, 12);

  if (Object.keys(patch).length > 0) {
    await User.updateOne({ _id: existing._id }, { $set: patch });
    console.log(`Updated ${role} account: ${email}`);
  } else {
    console.log(`${role} account already present: ${email}`);
  }
}

async function run(): Promise<void> {
  try {
    await connectToDatabase();

    await seedProducts();
    await seedCategories();
    await ensureUser(ADMIN_EMAIL, ADMIN_PASSWORD, "ADMIN", "AVORA Admin");
    await ensureUser(CUSTOMER_EMAIL, CUSTOMER_PASSWORD, "USER", "AVORA Customer");

    console.log("\nSeed complete. Test accounts:");
    console.log(`  Admin    -> ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
    console.log(`  Customer -> ${CUSTOMER_EMAIL} / ${CUSTOMER_PASSWORD}`);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void run();
