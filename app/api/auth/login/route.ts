import { rateLimit } from "@/lib/rateLimit";
import { NextResponse } from "next/server";
import { badRequest, readJson } from "@/lib/http";
import { dbErrorResponse } from "@/lib/dbError";
import bcrypt from "bcryptjs";
import { dbFindUserByEmail } from "@/lib/dbAdapter";
import { passwordVersion, setSessionCookie, signToken } from "@/lib/auth";
import { isDemoEmail, isDemoMode } from "@/lib/config";

export async function POST(req: Request) {
  try {
    const limited = await rateLimit(req, "login", 20, 900);
    if (limited) return limited;

    const body = await readJson(req);
    if (!body) return badRequest("Invalid request body.");
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const user = await dbFindUserByEmail(email);
    if (!user || (isDemoEmail(email) && !isDemoMode())) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = await signToken({
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      pv: passwordVersion(user.passwordHash),
    });

    const res = NextResponse.json({
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        savedSchemes: user.savedSchemes,
      },
    });

    setSessionCookie(res, token);

    return res;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return dbErrorResponse(err, "Server error during sign in.");
  }
}
