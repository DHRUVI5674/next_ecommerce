import mongoose from "mongoose";
import connectToDatabase from "../lib/db";
import User from "../models/User";
import { hashPassword } from "../lib/auth";

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim();
  const name = process.env.ADMIN_NAME?.trim() || "AVORA Admin";

  if (!email || !password) {
    console.error(
      "Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables."
    );
    process.exitCode = 1;
    return;
  }

  if (password.length < 8) {
    console.error("ADMIN_PASSWORD must be at least 8 characters long.");
    process.exitCode = 1;
    return;
  }

  try {
    await connectToDatabase();
    const passwordHash = await hashPassword(password);

    const existing = await User.findOne({ email });
    if (existing) {
      existing.name = name;
      existing.password = passwordHash;
      existing.role = "ADMIN";
      existing.isBlocked = false;
      await existing.save();
      console.log(`Updated existing admin account: ${email}`);
    } else {
      await User.create({
        name,
        email,
        password: passwordHash,
        role: "ADMIN",
        isBlocked: false,
      });
      console.log(`Created new admin account: ${email}`);
    }
  } catch (error) {
    console.error("Admin provisioning failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
