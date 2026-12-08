import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import User from "@/models/User";
import {
  setAuthCookie,
  signAuthToken,
  verifyPassword,
  type AuthUser,
  type UserRole,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validations/auth.schema";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many login attempts. Try again in ${rate.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email and password.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const userDoc = await User.findOne({ email: parsed.data.email })
      .select("_id name email phone role isBlocked password")
      .lean<{
        _id: unknown;
        name: string;
        email: string;
        phone?: string;
        role: UserRole;
        isBlocked?: boolean;
        password?: string;
      } | null>();

    if (!userDoc || !userDoc.password) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(parsed.data.password, userDoc.password);
    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    if (userDoc.isBlocked) {
      return NextResponse.json(
        {
          success: false,
          message: "Your account has been suspended. Please contact support.",
        },
        { status: 403 }
      );
    }

    if (parsed.data.loginAs === "ADMIN" && userDoc.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Access denied. This account does not have Admin privileges. Please use Customer Login.",
        },
        { status: 403 }
      );
    }

    const userPayload: AuthUser = {
      _id: String(userDoc._id),
      name: userDoc.name,
      email: userDoc.email,
      phone: userDoc.phone ?? "",
      role: userDoc.role,
      isBlocked: false,
    };

    const token = await signAuthToken({
      userId: userPayload._id,
      role: userPayload.role,
    });

    const response = NextResponse.json({
      success: true,
      message: "Logged in successfully.",
      user: userPayload,
    });

    setAuthCookie(response, token);
    return response;
  } catch (error) {
    console.error("POST /api/auth/login failed:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to log in right now.",
      },
      { status: 500 }
    );
  }
}
