/**
 * app/api/auth/me/route.ts
 * GET /api/auth/me — Returns the currently authenticated user from the session cookie.
 */

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getSessionFromCookies } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    await connectDB();
    const user = await User.findById(session.userId).select("name email");
    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    return NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
        },
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("GET /api/auth/me failed:", err);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
