/**
 * app/api/history/route.ts
 * GET  /api/history?userId=<id>&limit=20   — fetch user's past analyses
 * DELETE /api/history?id=<analysisId>       — delete one record
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSessionFromCookies } from "@/lib/session";
import Analysis from "@/models/Analysis";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const session = getSessionFromCookies();
    const userId = session?.userId || searchParams.get("userId") || "guest";
    const limit  = Math.min(Number(searchParams.get("limit") ?? "50"), 100);

    const records = await Analysis.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("companyName decision confidenceScore tickerSymbol createdAt verdictSummary");

    return NextResponse.json({ history: records }, { status: 200 });
  } catch (err: any) {
    console.error("GET /api/history failed:", err);
    return NextResponse.json({ error: err?.message ?? "Failed to fetch history" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

    await Analysis.findByIdAndDelete(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    console.error("DELETE /api/history failed:", err);
    return NextResponse.json({ error: err?.message ?? "Failed to delete record" }, { status: 500 });
  }
}
