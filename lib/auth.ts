import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { createHash } from "crypto";
import { isDemoEmail, isDemoMode } from "./config";
import { dbFindUserByEmail } from "./dbAdapter";

export type Role = "citizen" | "volunteer" | "admin";

export type SessionPayload = {
  userId: string;
  name: string;
  email: string;
  role: Role;
  /** Fingerprint of the password hash: changing the password ends older sessions. */
  pv: string;
};

export const passwordVersion = (hash: string) => createHash("sha256").update(hash).digest("hex").slice(0, 16);

export const COOKIE_NAME = "ao_token";

function getSecret() {
  let s = process.env.JWT_SECRET;
  if (!s) {
    // A secret that is visible in the source code lets anyone forge an admin session.
    if (process.env.NODE_ENV === "production") throw new Error("JWT_SECRET must be set in production.");
    s = "dev-only-secret-not-for-production";
  }
  return new TextEncoder().encode(s);
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.email || !payload.role || !payload.userId) return null;
    return {
      userId: String(payload.userId),
      name: String(payload.name || ""),
      email: String(payload.email),
      role: payload.role as Role,
      pv: String(payload.pv || ""),
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<(SessionPayload & { isDemo: boolean }) | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifyToken(token);
  if (!session) return null;
  const isDemo = isDemoEmail(session.email);
  if (isDemo && !isDemoMode()) return null;
  // Deleted accounts, role changes and password changes take effect immediately.
  const user = await dbFindUserByEmail(session.email);
  if (!user || passwordVersion(user.passwordHash) !== session.pv) return null;
  return { ...session, name: user.name, role: user.role, isDemo };
}

export function setSessionCookie(res: import("next/server").NextResponse, token: string) {
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}
