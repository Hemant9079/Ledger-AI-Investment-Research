/**
 * app/api/auth/logout/route.ts
 * POST /api/auth/logout — Clears the session cookie.
 */

import { NextResponse } from "next/server";
import { sessionCookieOptions } from "@/lib/session";

export const runtime = "nodejs";

export async function POST() {
  const res = NextResponse.json({ success: true }, { status: 200 });
  res.cookies.set({ ...sessionCookieOptions(0), value: "" });
  return res;
}
