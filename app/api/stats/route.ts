import { NextResponse } from "next/server";
import { dbGetStats } from "@/lib/dbAdapter";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = await dbGetStats();
    const isAdmin = (await getSessionUser())?.role === "admin";
    return NextResponse.json(isAdmin ? stats : { ...stats, dbError: null });
  } catch (err) {
    console.error("GET /api/stats error:", err);
    return NextResponse.json({ connected: false, error: "Stats unavailable." }, { status: 500 });
  }
}
