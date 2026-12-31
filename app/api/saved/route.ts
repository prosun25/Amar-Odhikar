import { NextResponse } from "next/server";
import { badRequest, readJson } from "@/lib/http";
import { dbErrorResponse } from "@/lib/dbError";
import { getSessionUser } from "@/lib/auth";
import { dbFindUserByEmail, dbToggleSavedScheme } from "@/lib/dbAdapter";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return NextResponse.json({ savedSchemes: [] });
    const user = await dbFindUserByEmail(session.email);
    return NextResponse.json({ savedSchemes: user?.savedSchemes ?? [] });
  } catch {
    return NextResponse.json({ savedSchemes: [] });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: "Sign in required to sync bookmarks." }, { status: 401 });
    }

    const body = await readJson(req);
    if (!body) return badRequest("Invalid request body.");
    const schemeId = String(body.schemeId || "").trim();
    if (!schemeId || schemeId.length > 60) {
      return NextResponse.json({ error: "schemeId is required." }, { status: 400 });
    }

    const savedSchemes = await dbToggleSavedScheme(session.email, schemeId);
    if (!savedSchemes) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ savedSchemes });
  } catch (err) {
    console.error("POST /api/saved error:", err);
    return dbErrorResponse(err, "Failed to update saved benefits.");
  }
}
