/**
 * app/api/auth/login/route.ts
 * POST /api/auth/login — Authenticates user against MongoDB and sets session cookie.
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import {
  verifyPassword,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = body?.email?.trim()?.toLowerCase();
    const password = body?.password;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const userId = user._id.toString();
    const token = createSessionToken({
      userId,
      name: user.name,
      email: user.email,
    });

    const res = NextResponse.json(
      {
        user: {
          id: userId,
          name: user.name,
          email: user.email,
        },
      },
      { status: 200 }
    );
    res.cookies.set({ ...sessionCookieOptions(), value: token });
    return res;
  } catch (err: any) {
    console.error("POST /api/auth/login failed:", err);
    return NextResponse.json(
      { error: err?.message ?? "Failed to sign in." },
      { status: 500 }
    );
  }
}
