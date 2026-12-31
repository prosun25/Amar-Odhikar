import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSessionUser, passwordVersion, setSessionCookie, signToken } from "@/lib/auth";
import { dbFindUserByEmail, dbSetPassword } from "@/lib/dbAdapter";
import { dbErrorResponse } from "@/lib/dbError";
import { badRequest, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const limited = await rateLimit(req, "password", 10, 900);
    if (limited) return limited;
    const session = await getSessionUser();
    if (!session) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    if (session.isDemo) return NextResponse.json({ error: "Demo passwords cannot be changed." }, { status: 403 });

    const body = await readJson(req);
    if (!body) return badRequest("Invalid request body.");
    const current = String(body.currentPassword || "");
    const next = String(body.newPassword || "");
    const min = session.role === "citizen" ? 6 : 10;
    if (next.length < min || next.length > 200) return badRequest(`New password must be at least ${min} characters.`);

    const user = await dbFindUserByEmail(session.email);
    if (!user || !(await bcrypt.compare(current, user.passwordHash))) return badRequest("Current password is not correct.");

    const passwordHash = await bcrypt.hash(next, 10);
    await dbSetPassword(user.email, passwordHash);
    const res = NextResponse.json({ ok: true });
    setSessionCookie(res, await signToken({ userId: user.id, name: user.name, email: user.email, role: user.role, pv: passwordVersion(passwordHash) }));
    return res;
  } catch (err) {
    console.error("POST /api/account/password error:", err);
    return dbErrorResponse(err, "Failed to change password.");
  }
}
