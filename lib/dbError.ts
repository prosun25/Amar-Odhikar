import { NextResponse } from "next/server";

export class DbUnavailableError extends Error {}

export function dbErrorResponse(err: unknown, fallback: string) {
  if (err instanceof DbUnavailableError) {
    return NextResponse.json(
      { error: "Could not save: the database is unreachable. Please try again shortly." },
      { status: 503 }
    );
  }
  return NextResponse.json({ error: fallback }, { status: 500 });
}
