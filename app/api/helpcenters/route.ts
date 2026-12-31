import { NextResponse } from "next/server";
import { badRequest, readJson } from "@/lib/http";
import { dbErrorResponse } from "@/lib/dbError";
import { dbCreateHelpCenter, dbDeleteHelpCenter, dbListHelpCenters } from "@/lib/dbAdapter";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const helpCenters = await dbListHelpCenters({
      district: searchParams.get("district"),
      type: searchParams.get("type"),
    });
    return NextResponse.json({ helpCenters });
  } catch (err) {
    console.error("GET /api/helpcenters error:", err);
    return NextResponse.json({ error: "Failed to load help centres." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== "admin" || session.isDemo) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const body = await readJson(req);
    if (!body) return badRequest("Invalid request body.");
    const name = String(body.name || "").trim();
    const type = body.type;
    const district = String(body.district || "").trim();
    const address = String(body.address || "").trim();
    const phone = String(body.phone || "").trim();
    const hours = String(body.hours || "Sun–Thu, 9am–5pm").trim();

    if (!name || !type || !district || !address || !phone) {
      return NextResponse.json({ error: "All help centre fields are required." }, { status: 400 });
    }

    if (!["Legal Aid", "Social Services", "Women & Children", "Disability", "NGO"].includes(type)) {
      return badRequest("Invalid help centre type.");
    }
    if ([name, district, address, phone, hours].some((v) => v.length > 200)) {
      return badRequest("One of the fields is too long.");
    }

    const helpCenter = await dbCreateHelpCenter({ name, type, district, address, phone, hours });
    return NextResponse.json({ helpCenter }, { status: 201 });
  } catch (err) {
    console.error("POST /api/helpcenters error:", err);
    return dbErrorResponse(err, "Failed to create help centre.");
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== "admin" || session.isDemo) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    const id = new URL(req.url).searchParams.get("id") || "";
    if (!(await dbDeleteHelpCenter(id))) return NextResponse.json({ error: "Help centre not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return dbErrorResponse(err, "Failed to delete help centre.");
  }
}
