import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import User from "@/models/User";

export const AUTH_COOKIE_NAME = "avora_session";
const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type UserRole = "USER" | "ADMIN";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isBlocked: boolean;
}

interface TokenPayload {
  sub: string;
  role: UserRole;
}

function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET || process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET or AUTH_SECRET must be configured.");
    }
    return new TextEncoder().encode("avora-dev-fallback-secret-change-me");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  if (!hash) return false;
  return bcrypt.compare(password, hash);
}

export async function signAuthToken(payload: {
  userId: string;
  role: UserRole;
}): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_MAX_AGE_SECONDS}s`)
    .sign(getJwtSecretBytes());
}

export async function verifyAuthToken(
  token: string
): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    if (!payload.sub || (payload.role !== "USER" && payload.role !== "ADMIN")) {
      return null;
    }
    return {
      sub: payload.sub,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function setAuthCookie(response: NextResponse, token: string): void {
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_MAX_AGE_SECONDS,
  });
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return null;
    }

    const verified = await verifyAuthToken(token);
    if (!verified) {
      return null;
    }

    await connectToDatabase();
    const userDoc = await User.findById(verified.sub)
      .select("_id name email phone role isBlocked")
      .lean<{
        _id: unknown;
        name: string;
        email: string;
        phone?: string;
        role: UserRole;
        isBlocked?: boolean;
      } | null>();

    if (!userDoc || userDoc.isBlocked) {
      return null;
    }

    return {
      _id: String(userDoc._id),
      name: userDoc.name,
      email: userDoc.email,
      phone: userDoc.phone ?? "",
      role: userDoc.role,
      isBlocked: Boolean(userDoc.isBlocked),
    };
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<AuthUser | null> {
  return getCurrentUser();
}

export async function requireAdmin(): Promise<AuthUser | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return null;
  }
  return user;
}
