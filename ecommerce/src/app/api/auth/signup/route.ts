import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import User from "@/models/User";
import {
  hashPassword,
  setAuthCookie,
  signAuthToken,
  type AuthUser,
} from "@/lib/auth";
import { signupSchema } from "@/lib/validations/auth.schema";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`signup:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many signup attempts. Try again in ${rate.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);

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

    const existingUser = await User.findOne({ email: parsed.data.email })
      .select("_id")
      .lean();

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const createdUser = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      password: passwordHash,
      role: "USER", // Never allow public signup to self-assign ADMIN
    });

    const userPayload: AuthUser = {
      _id: String(createdUser._id),
      name: createdUser.name,
      email: createdUser.email,
      phone: createdUser.phone ?? "",
      role: "USER",
      isBlocked: false,
    };

    const token = await signAuthToken({
      userId: userPayload._id,
      role: "USER",
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "Account created successfully.",
        user: userPayload,
      },
      { status: 201 }
    );

    setAuthCookie(response, token);
    return response;
  } catch (error) {
    console.error("POST /api/auth/signup failed:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to create account right now.",
      },
      { status: 500 }
    );
  }
}
