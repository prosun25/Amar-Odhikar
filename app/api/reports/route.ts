import { rateLimit } from "@/lib/rateLimit";
import { NextResponse } from "next/server";
import { dbCreateReport, dbListReports } from "@/lib/dbAdapter";
import { getSessionUser } from "@/lib/auth";
import { badRequest, readJson } from "@/lib/http";
import { isAllowedEvidenceUrl, serializeReport as serialize } from "@/lib/report";
import { dbErrorResponse } from "@/lib/dbError";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getSessionUser();
    const isStaff = session?.role === "admin" || session?.role === "volunteer";
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const district = searchParams.get("district");
    const mine = searchParams.get("mine");

    // Tracking IDs are private: the public gets no list, citizens get only their own reports.
    if (!session) return NextResponse.json({ reports: [] });

    const docs = await dbListReports({
      status,
      district,
      userEmail: !isStaff || mine === "1" ? session.email : null,
    });

    return NextResponse.json({
      reports: docs.map((d) => serialize(d, isStaff && !session.isDemo)),
    });
  } catch (err) {
    console.error("GET /api/reports error:", err);
    return NextResponse.json({ error: "Failed to load reports." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const limited = await rateLimit(req, "report", 20, 3600);
    if (limited) return limited;

    const session = await getSessionUser();
    const body = await readJson(req);
    if (!body) return badRequest("Invalid request body.");

    const category = String(body.category || "").trim();
    const description = String(body.description || "").trim();
    const district = String(body.district || "").trim();
    const location = String(body.location || "").trim();
    const anonymous = body.anonymous !== false;
    const name = !anonymous && body.name ? String(body.name).trim() : undefined;
    const phone = !anonymous && body.phone ? String(body.phone).trim() : undefined;
    const evidenceUrl = body.evidenceUrl ? String(body.evidenceUrl) : undefined;
    const evidenceName = body.evidenceName ? String(body.evidenceName) : undefined;

    if (!category || description.length < 20 || !district) {
      return NextResponse.json(
        { error: "Category, district, and a description of at least 20 characters are required." },
        { status: 400 }
      );
    }

    if (
      category.length > 100 || district.length > 60 || location.length > 200 || description.length > 5000 ||
      (name?.length ?? 0) > 100 || (phone?.length ?? 0) > 30 || (evidenceName?.length ?? 0) > 200
    ) {
      return badRequest("One of the fields is too long.");
    }
    if (evidenceUrl && !isAllowedEvidenceUrl(evidenceUrl)) return badRequest("Invalid evidence link.");

    const created = await dbCreateReport({
      category,
      description,
      district,
      location,
      anonymous,
      name,
      phone,
      userEmail: !anonymous && session?.email ? session.email : undefined,
      evidenceUrl,
      evidenceName,
    });

    return NextResponse.json({ report: serialize(created, false) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reports error:", err);
    return dbErrorResponse(err, "Failed to submit report.");
  }
}
