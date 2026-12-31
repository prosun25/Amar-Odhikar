import { rateLimit } from "@/lib/rateLimit";
import { NextResponse } from "next/server";
import { dbGetReport, dbUpdateReportStatus, } from "@/lib/dbAdapter";
import type { ReportStatusType } from "@/lib/models/Report";
import { getSessionUser } from "@/lib/auth";
import { badRequest, readJson } from "@/lib/http";
import { serializeReport as serialize } from "@/lib/report";
import { dbErrorResponse } from "@/lib/dbError";

export const dynamic = "force-dynamic";

const validStatuses: ReportStatusType[] = ["Submitted", "Under Review", "Referred", "Resolved"];

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const limited = await rateLimit(req, "track", 120, 900);
    if (limited) return limited;

    const session = await getSessionUser();
    const isStaff = session?.role === "admin" || session?.role === "volunteer";
    const report = await dbGetReport((await params).id);

    if (!report) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    return NextResponse.json({ report: serialize(report, isStaff && !session?.isDemo) });
  } catch (err) {
    console.error("GET /api/reports/[id] error:", err);
    return NextResponse.json({ error: "Failed to load report." }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session || (session.role !== "admin" && session.role !== "volunteer")) {
      return NextResponse.json({ error: "Unauthorized. Volunteer or Admin access required." }, { status: 403 });
    }

    const body = await readJson(req);
    if (!body) return badRequest("Invalid request body.");
    const status = body.status as ReportStatusType;
    const note = String(body.note || "").trim();

    if (note.length > 1000) return badRequest("Note is too long.");

    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }

    const updated = await dbUpdateReportStatus(
      (await params).id,
      status,
      note,
      `${session.name} (${session.role})`
    );

    if (!updated) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    return NextResponse.json({ report: serialize(updated, !session.isDemo) });
  } catch (err) {
    console.error("PATCH /api/reports/[id] error:", err);
    return dbErrorResponse(err, "Failed to update report.");
  }
}
