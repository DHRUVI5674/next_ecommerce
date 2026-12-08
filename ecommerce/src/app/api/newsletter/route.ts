import { NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/db";
import NewsletterSubscriber from "@/models/NewsletterSubscriber";

const subscribeSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  source: z.string().trim().max(40).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = subscribeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message ?? "Invalid subscription request.",
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    await NewsletterSubscriber.updateOne(
      { email: parsed.data.email },
      { $setOnInsert: { email: parsed.data.email, source: parsed.data.source ?? "site" } },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: "You're on the list. Watch your inbox for the AVORA edit.",
    });
  } catch (error) {
    console.error("POST /api/newsletter failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to subscribe right now. Please try again." },
      { status: 500 }
    );
  }
}
