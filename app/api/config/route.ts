import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ demoMode: isDemoMode() });
}
