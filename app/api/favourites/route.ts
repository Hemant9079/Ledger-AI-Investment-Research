/**
 * app/api/favourites/route.ts
 * GET    /api/favourites?userId=<id>              — list favourites
 * POST   /api/favourites                          — add a favourite  { userId, companyName, tickerSymbol, lastPrice }
 * DELETE /api/favourites?userId=<id>&company=<n>  — remove a favourite
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSessionFromCookies } from "@/lib/session";
import Favourite from "@/models/Favourite";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const session = getSessionFromCookies();
    const userId = session?.userId || searchParams.get("userId") || "guest";

    const favs = await Favourite.find({ userId }).sort({ addedAt: -1 });
    return NextResponse.json({ favourites: favs }, { status: 200 });
  } catch (err: any) {
    console.error("GET /api/favourites failed:", err);
    return NextResponse.json({ error: err?.message ?? "Failed to fetch favourites" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const session = getSessionFromCookies();
    const userId = session?.userId || body.userId || "guest";
    const { companyName, tickerSymbol = null, lastPrice = null } = body;

    if (!companyName) {
      return NextResponse.json({ error: "companyName is required" }, { status: 400 });
    }

    // Upsert — if already exists, update lastPrice & lastChecked
    const fav = await Favourite.findOneAndUpdate(
      { userId, companyName: { $regex: new RegExp(`^${companyName}$`, "i") } },
      { userId, companyName, tickerSymbol, lastPrice, lastChecked: new Date(), addedAt: new Date() },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json({ favourite: fav }, { status: 200 });
  } catch (err: any) {
    console.error("POST /api/favourites failed:", err);
    return NextResponse.json({ error: err?.message ?? "Failed to save favourite" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const userId  = searchParams.get("userId") || "guest";
    const company = searchParams.get("company");

    if (!company) return NextResponse.json({ error: "company is required" }, { status: 400 });

    await Favourite.findOneAndDelete({
      userId,
      companyName: { $regex: new RegExp(`^${company}$`, "i") },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    console.error("DELETE /api/favourites failed:", err);
    return NextResponse.json({ error: err?.message ?? "Failed to delete favourite" }, { status: 500 });
  }
}
