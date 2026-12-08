import crypto from "crypto";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import User from "@/models/User";
import { forgotPasswordSchema } from "@/lib/validations/auth.schema";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendPasswordResetEmail } from "@/lib/services/email.service";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`forgot-password:${ip}`, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many requests. Try again in ${rate.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid email address.",
        },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const userDoc = await User.findOne({ email: parsed.data.email }).select(
      "_id email isBlocked"
    );

    if (userDoc && !userDoc.isBlocked) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      userDoc.resetPasswordTokenHash = tokenHash;
      userDoc.resetPasswordExpiresAt = expiresAt;
      await userDoc.save();

      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

      const emailResult = await sendPasswordResetEmail(
        userDoc.email,
        resetUrl
      );

      if (!emailResult.sent) {
        return NextResponse.json({
          success: true,
          emailConfigured: emailResult.configured,
          message:
            "Reset token generated, but email delivery is not configured in this environment. Check server configuration (SMTP_HOST, SMTP_USER, SMTP_PASS, EMAIL_FROM).",
        });
      }
    }

    return NextResponse.json({
      success: true,
      emailConfigured: true,
      message:
        "If an account exists for that email, password reset instructions have been sent.",
    });
  } catch (error) {
    console.error("POST /api/auth/forgot-password failed:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to process password reset request.",
      },
      { status: 500 }
    );
  }
}
