import { NextResponse } from "next/server";
import connectToDatabase from "../../../lib/db";

export async function GET() {
  try {
    await connectToDatabase();

    return NextResponse.json({
      success: true,
      message: "MongoDB Connected Successfully",
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Database Connection Failed",
      },
      { status: 500 }
    );
  }
}