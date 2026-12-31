import { rateLimit } from "@/lib/rateLimit";
import { NextResponse } from "next/server";
import { badRequest, readJson } from "@/lib/http";
import { dbErrorResponse } from "@/lib/dbError";
import bcrypt from "bcryptjs";
import { dbCreateUser, dbFindUserByEmail } from "@/lib/dbAdapter";
import { passwordVersion, setSessionCookie, signToken } from "@/lib/auth";
import { envAdmin, isDemoEmail } from "@/lib/config";

export async function POST(req: Request) {
  try {
    const limited = await rateLimit(req, "register", 20, 3600);
    if (limited) return limited;

    const body = await readJson(req);
    if (!body) return badRequest("Invalid request body.");
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const savedSchemes = Array.isArray(body.savedSchemes) ? body.savedSchemes.slice(0, 50).map((s: unknown) => String(s).slice(0, 60)) : [];

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    if (name.length > 100 || email.length > 200 || password.length > 200) {
      return badRequest("One of the fields is too long.");
    }

    if (isDemoEmail(email) || email === envAdmin()?.email) {
      return badRequest("This email address is reserved.");
    }

    const exists = await dbFindUserByEmail(email);
    if (exists) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await dbCreateUser({
      name,
      email,
      passwordHash,
      role: "citizen",
      savedSchemes,
    });

    const token = await signToken({
      userId: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      pv: passwordVersion(created.passwordHash),
    });

    const res = NextResponse.json(
      {
        user: {
          name: created.name,
          email: created.email,
          role: created.role,
          savedSchemes: created.savedSchemes,
        },
      },
      { status: 201 }
    );

    setSessionCookie(res, token);

    return res;
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    if ((err as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    return dbErrorResponse(err, "Server error creating account.");
  }
}
