/**
 * app/api/auth/signup/route.ts
 * POST /api/auth/signup — Registers a new user in MongoDB and sets session cookie.
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import {
  hashPassword,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = body?.name?.trim();
    const email = body?.email?.trim()?.toLowerCase();
    const password = body?.password;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const user = await User.create({
      name,
      email,
      passwordHash,
      provider: "credentials",
    });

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
      { status: 201 }
    );
    res.cookies.set({ ...sessionCookieOptions(), value: token });
    return res;
  } catch (err: any) {
    console.error("POST /api/auth/signup failed:", err);
    return NextResponse.json(
      { error: err?.message ?? "Failed to create account." },
      { status: 500 }
    );
  }
}
