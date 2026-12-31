import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { dbFindUserByEmail } from "@/lib/dbAdapter";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ user: null });
    }
    const user = await dbFindUserByEmail(session.email);
    if (!user) {
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        savedSchemes: user.savedSchemes,
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
