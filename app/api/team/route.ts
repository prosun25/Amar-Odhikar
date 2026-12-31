import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSessionUser } from "@/lib/auth";
import { isDemoEmail } from "@/lib/config";
import { dbCreateUser, dbDeleteVolunteer, dbFindUserByEmail, dbListVolunteers } from "@/lib/dbAdapter";
import { dbErrorResponse } from "@/lib/dbError";
import { badRequest, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Volunteer accounts are managed only by a real (non-demo) administrator. */
async function isRealAdmin() {
  const s = await getSessionUser();
  return Boolean(s && s.role === "admin" && !s.isDemo);
}
const forbidden = () => NextResponse.json({ error: "Admin access required." }, { status: 403 });

export async function GET() {
  if (!(await isRealAdmin())) return forbidden();
  return NextResponse.json({ volunteers: await dbListVolunteers() });
}

export async function POST(req: Request) {
  try {
    if (!(await isRealAdmin())) return forbidden();
    const body = await readJson(req);
    if (!body) return badRequest("Invalid request body.");
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (name.length < 2 || name.length > 100) return badRequest("Please enter a name.");
    if (!email.includes("@") || email.length > 200 || isDemoEmail(email)) return badRequest("Please enter a valid email address.");
    if (password.length < 10 || password.length > 200) return badRequest("Password must be at least 10 characters.");
    if (await dbFindUserByEmail(email)) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    await dbCreateUser({ name, email, passwordHash: await bcrypt.hash(password, 10), role: "volunteer", savedSchemes: [] });
    return NextResponse.json({ volunteer: { name, email } }, { status: 201 });
  } catch (err) {
    console.error("POST /api/team error:", err);
    return dbErrorResponse(err, "Failed to create volunteer.");
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await isRealAdmin())) return forbidden();
    const email = new URL(req.url).searchParams.get("email") || "";
    if (!(await dbDeleteVolunteer(email))) return NextResponse.json({ error: "Volunteer not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return dbErrorResponse(err, "Failed to remove volunteer.");
  }
}
