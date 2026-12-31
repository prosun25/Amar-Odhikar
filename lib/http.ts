import { NextResponse } from "next/server";

/** Parses a JSON object body; returns null for malformed JSON or non-objects. */
export async function readJson(req: Request): Promise<Record<string, any> | null> {
  const body = await req.json().catch(() => null);
  return body && typeof body === "object" && !Array.isArray(body) ? body : null;
}

export const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });
