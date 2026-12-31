import { NextResponse } from "next/server";
import { dbListSchemes } from "@/lib/dbAdapter";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const schemes = await dbListSchemes();
    return NextResponse.json({ schemes });
  } catch (err) {
    console.error("GET /api/schemes error:", err);
    return NextResponse.json({ error: "Failed to load schemes." }, { status: 500 });
  }
}
