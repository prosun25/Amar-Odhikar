import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import { DbUnavailableError } from "./dbError";
import { ensureSeeded } from "./seed";
import { getLastDbError } from "./mongodb";
import { UserModel } from "./models/User";
import { ReportModel, type ReportStatusType } from "./models/Report";
import { SchemeModel } from "./models/Scheme";
import { HelpCenterModel } from "./models/HelpCenter";
import { schemes } from "./schemes";
import { envAdmin, isDemoMode } from "./config";
import { helpCenters, type HelpCenter } from "./helpcenters";
import type { Role } from "./auth";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  savedSchemes: string[];
};

export type StoredReport = {
  trackingId: string;
  category: string;
  description: string;
  district: string;
  location: string;
  anonymous: boolean;
  name?: string;
  phone?: string;
  userEmail?: string;
  evidenceUrl?: string;
  evidenceName?: string;
  status: ReportStatusType;
  createdAt: string;
  timeline: { status: ReportStatusType; note: string; updatedBy?: string; at: string }[];
};

type FallbackMemory = {
  initialized: boolean;
  users: StoredUser[];
  reports: StoredReport[];
  helpCenters: HelpCenter[];
};

declare global {
  // eslint-disable-next-line no-var
  var _aoFallback: FallbackMemory | undefined;
}

const mem: FallbackMemory = global._aoFallback ?? {
  initialized: false,
  users: [],
  reports: [],
  helpCenters: [...helpCenters],
};
global._aoFallback = mem;

async function initFallback() {
  if (mem.initialized) return;
  const [cHash, vHash, aHash] = await Promise.all([
    bcrypt.hash("citizen123", 10),
    bcrypt.hash("volunteer123", 10),
    bcrypt.hash("admin123", 10),
  ]);
  mem.users = !isDemoMode() ? [] : [
    {
      id: "u-citizen",
      name: "Rahima Begum",
      email: "citizen@amarodhikar.demo",
      passwordHash: cHash,
      role: "citizen",
      savedSchemes: ["old-age-allowance", "widow-allowance", "legal-aid"],
    },
    {
      id: "u-volunteer",
      name: "Tanvir Hasan",
      email: "volunteer@amarodhikar.demo",
      passwordHash: vHash,
      role: "volunteer",
      savedSchemes: [],
    },
    {
      id: "u-admin",
      name: "Admin",
      email: "admin@amarodhikar.demo",
      passwordHash: aHash,
      role: "admin",
      savedSchemes: [],
    },
  ];

  const admin = envAdmin();
  if (admin) {
    mem.users.push({ id: "u-env-admin", name: "Administrator", email: admin.email, passwordHash: await bcrypt.hash(admin.password, 10), role: "admin", savedSchemes: [] });
  }

  const mk = (
    trackingId: string,
    category: string,
    description: string,
    district: string,
    location: string,
    status: ReportStatusType,
    daysAgo: number
  ): StoredReport => {
    const flow: ReportStatusType[] = ["Submitted", "Under Review", "Referred", "Resolved"];
    return {
      trackingId,
      category,
      description,
      district,
      location,
      anonymous: true,
      status,
      createdAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
      timeline: flow.slice(0, flow.indexOf(status) + 1).map((s, i) => ({
        status: s,
        note:
          s === "Submitted"
            ? "Report received securely."
            : s === "Under Review"
            ? "Assigned to a verified community volunteer for review."
            : s === "Referred"
            ? "Referred to District Legal Aid Office (NLASO) for action."
            : "Issue resolved with local authorities.",
        updatedBy: s === "Submitted" ? "System" : "Tanvir Hasan (Volunteer)",
        at: new Date(Date.now() - Math.max(0, daysAgo - i * 2) * 86400000).toISOString(),
      })),
    };
  };

  if (isDemoMode()) mem.reports = [
    mk("AO-7K2P9Q", "Denied allowance / bribe demanded", "Union office broker asked for ৳3,000 to include my elderly mother in the old age allowance list.", "Dhaka", "Savar, Ashulia", "Under Review", 6),
    mk("AO-3M8X1D", "Disability access denied", "Upazila health complex counter has no wheelchair ramp; persons with disabilities cannot enter the second floor.", "Chattogram", "Patiya", "Referred", 12),
    mk("AO-9T4B6Z", "Workplace / wage discrimination", "Female daily workers paid ৳150 less than male workers for the exact same shift and workload.", "Rajshahi", "Paba", "Submitted", 2),
    mk("AO-5H1N7C", "Caste / ethnicity discrimination", "Dalit children were refused equal front-bench seating with other students at a local school.", "Khulna", "Dumuria", "Resolved", 25),
    mk("AO-2R6W3E", "Gender / gender identity discrimination", "Hijra citizen was turned away when trying to open a mobile banking account for allowance disbursement.", "Dhaka", "Mirpur", "Under Review", 4),
  ];
  mem.initialized = true;
}

async function isMongoReady(): Promise<boolean> {
  try {
    await ensureSeeded();
    return true;
  } catch {
    await initFallback();
    return false;
  }
}

/** For writes: in-memory fallback is only for demo setups with no MONGODB_URI, otherwise data would be lost. */
async function canPersist(): Promise<boolean> {
  const ready = await isMongoReady();
  if (!ready && process.env.MONGODB_URI) throw new DbUnavailableError();
  return ready;
}

export async function dbFindUserByEmail(email: string): Promise<StoredUser | null> {
  if (await isMongoReady()) {
    const u = await UserModel.findOne({ email }).lean();
    if (!u) return null;
    return {
      id: String(u._id),
      name: u.name,
      email: u.email,
      passwordHash: u.passwordHash,
      role: u.role,
      savedSchemes: u.savedSchemes ?? [],
    };
  }
  return mem.users.find((u) => u.email === email) ?? null;
}

export async function dbCreateUser(data: Omit<StoredUser, "id">): Promise<StoredUser> {
  if (await canPersist()) {
    const c = await UserModel.create(data);
    return {
      id: String(c._id),
      name: c.name,
      email: c.email,
      passwordHash: c.passwordHash,
      role: c.role,
      savedSchemes: c.savedSchemes ?? [],
    };
  }
  const u: StoredUser = { ...data, id: "u-" + Date.now().toString(36) };
  mem.users.push(u);
  return u;
}

export async function dbToggleSavedScheme(email: string, schemeId: string): Promise<string[] | null> {
  if (await canPersist()) {
    const user = await UserModel.findOne({ email });
    if (!user) return null;
    const idx = user.savedSchemes.indexOf(schemeId);
    if (idx >= 0) user.savedSchemes.splice(idx, 1);
    else user.savedSchemes.push(schemeId);
    await user.save();
    return user.savedSchemes;
  }
  const u = mem.users.find((x) => x.email === email);
  if (!u) return null;
  u.savedSchemes = u.savedSchemes.includes(schemeId)
    ? u.savedSchemes.filter((s) => s !== schemeId)
    : [...u.savedSchemes, schemeId];
  return u.savedSchemes;
}

function generateTrackingId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "AO-";
  for (let i = 0; i < 6; i++) code += chars[randomInt(chars.length)];
  return code;
}

export async function dbListReports(opts?: {
  status?: string | null;
  district?: string | null;
  userEmail?: string | null;
}): Promise<StoredReport[]> {
  if (await isMongoReady()) {
    const filter: Record<string, unknown> = {};
    if (opts?.status && opts.status !== "All") filter.status = opts.status;
    if (opts?.district && opts.district !== "All") filter.district = opts.district;
    if (opts?.userEmail) filter.userEmail = opts.userEmail;
    const docs = await ReportModel.find(filter).sort({ createdAt: -1 }).limit(500).lean();
    return docs.map((d) => ({
      trackingId: d.trackingId,
      category: d.category,
      description: d.description,
      district: d.district,
      location: d.location || "",
      anonymous: d.anonymous,
      name: d.name,
      phone: d.phone,
      userEmail: d.userEmail,
      evidenceUrl: d.evidenceUrl,
      evidenceName: d.evidenceName,
      status: d.status,
      createdAt: new Date(d.createdAt).toISOString(),
      timeline: (d.timeline || []).map((t) => ({
        status: t.status,
        note: t.note,
        updatedBy: t.updatedBy,
        at: new Date(t.at).toISOString(),
      })),
    }));
  }

  return mem.reports.filter((r) => {
    if (opts?.status && opts.status !== "All" && r.status !== opts.status) return false;
    if (opts?.district && opts.district !== "All" && r.district !== opts.district) return false;
    if (opts?.userEmail && r.userEmail !== opts.userEmail) return false;
    return true;
  });
}

export async function dbGetReport(trackingId: string): Promise<StoredReport | null> {
  const code = trackingId.trim().toUpperCase();
  if (await isMongoReady()) {
    const d = await ReportModel.findOne({ trackingId: code }).lean();
    if (!d) return null;
    return {
      trackingId: d.trackingId,
      category: d.category,
      description: d.description,
      district: d.district,
      location: d.location || "",
      anonymous: d.anonymous,
      name: d.name,
      phone: d.phone,
      userEmail: d.userEmail,
      evidenceUrl: d.evidenceUrl,
      evidenceName: d.evidenceName,
      status: d.status,
      createdAt: new Date(d.createdAt).toISOString(),
      timeline: (d.timeline || []).map((t) => ({
        status: t.status,
        note: t.note,
        updatedBy: t.updatedBy,
        at: new Date(t.at).toISOString(),
      })),
    };
  }
  return mem.reports.find((r) => r.trackingId.toUpperCase() === code) ?? null;
}

export async function dbCreateReport(input: {
  category: string;
  description: string;
  district: string;
  location: string;
  anonymous: boolean;
  name?: string;
  phone?: string;
  userEmail?: string;
  evidenceUrl?: string;
  evidenceName?: string;
}): Promise<StoredReport> {
  const now = new Date();
  const initialNote = input.evidenceUrl
    ? "Report and supporting evidence received securely."
    : "Report received securely.";

  if (await canPersist()) {
    let trackingId = generateTrackingId();
    for (let i = 0; i < 4; i++) {
      if (!(await ReportModel.exists({ trackingId }))) break;
      trackingId = generateTrackingId();
    }
    const c = await ReportModel.create({
      trackingId,
      ...input,
      status: "Submitted",
      timeline: [{ status: "Submitted", note: initialNote, updatedBy: "System", at: now }],
    });
    return {
      trackingId: c.trackingId,
      category: c.category,
      description: c.description,
      district: c.district,
      location: c.location || "",
      anonymous: c.anonymous,
      name: c.name,
      phone: c.phone,
      userEmail: c.userEmail,
      evidenceUrl: c.evidenceUrl,
      evidenceName: c.evidenceName,
      status: c.status,
      createdAt: new Date(c.createdAt).toISOString(),
      timeline: c.timeline.map((t) => ({
        status: t.status,
        note: t.note,
        updatedBy: t.updatedBy,
        at: new Date(t.at).toISOString(),
      })),
    };
  }

  const report: StoredReport = {
    trackingId: generateTrackingId(),
    ...input,
    status: "Submitted",
    createdAt: now.toISOString(),
    timeline: [{ status: "Submitted", note: initialNote, updatedBy: "System", at: now.toISOString() }],
  };
  mem.reports.unshift(report);
  return report;
}

export async function dbUpdateReportStatus(
  trackingId: string,
  status: ReportStatusType,
  note: string,
  updatedBy: string
): Promise<StoredReport | null> {
  const code = trackingId.trim().toUpperCase();
  if (await canPersist()) {
    const d = await ReportModel.findOneAndUpdate(
      { trackingId: code },
      {
        $set: { status },
        $push: {
          timeline: {
            status,
            note: note || `Status updated to ${status}.`,
            updatedBy,
            at: new Date(),
          },
        },
      },
      { new: true }
    ).lean();
    if (!d) return null;
    return {
      trackingId: d.trackingId,
      category: d.category,
      description: d.description,
      district: d.district,
      location: d.location || "",
      anonymous: d.anonymous,
      name: d.name,
      phone: d.phone,
      userEmail: d.userEmail,
      evidenceUrl: d.evidenceUrl,
      evidenceName: d.evidenceName,
      status: d.status,
      createdAt: new Date(d.createdAt).toISOString(),
      timeline: (d.timeline || []).map((t) => ({
        status: t.status,
        note: t.note,
        updatedBy: t.updatedBy,
        at: new Date(t.at).toISOString(),
      })),
    };
  }

  const found = mem.reports.find((r) => r.trackingId.toUpperCase() === code);
  if (!found) return null;
  found.status = status;
  found.timeline.push({
    status,
    note: note || `Status updated to ${status}.`,
    updatedBy,
    at: new Date().toISOString(),
  });
  return found;
}

export async function dbListSchemes() {
  if (await isMongoReady()) {
    const docs = await SchemeModel.find().lean();
    return docs.map((s) => ({
      id: s.schemeId,
      name: s.name,
      nameBn: s.nameBn,
      category: s.category,
      ministry: s.ministry,
      benefit: s.benefit,
      amountMonthly: s.amountMonthly,
      summary: s.summary,
      criteria: s.criteria,
      documents: s.documents,
      howToApply: s.howToApply,
      applyUrl: s.applyUrl,
    }));
  }
  return schemes.map(({ check: _c, ...rest }) => rest);
}

const SAMPLE_IDS = ["h2", "h4", "h6", "h7", "h9", "h10", "h11", "h12"];
const visible = <T extends { id: string }>(list: T[]) => (isDemoMode() ? list : list.filter((h) => !SAMPLE_IDS.includes(h.id)));

export async function dbListHelpCenters(opts?: { district?: string | null; type?: string | null }) {
  if (await isMongoReady()) {
    const filter: Record<string, unknown> = {};
    if (opts?.district && opts.district !== "All") filter.district = opts.district;
    if (opts?.type && opts.type !== "All") filter.type = opts.type;
    const docs = await HelpCenterModel.find(filter).sort({ district: 1, name: 1 }).lean();
    return visible(docs.map((h) => ({
      id: h.centerId,
      name: h.name,
      type: h.type,
      district: h.district,
      address: h.address,
      phone: h.phone,
      hours: h.hours,
    })));
  }
  return visible(mem.helpCenters).filter((h) => {
    if (opts?.district && opts.district !== "All" && h.district !== opts.district) return false;
    if (opts?.type && opts.type !== "All" && h.type !== opts.type) return false;
    return true;
  });
}

export async function dbCreateHelpCenter(data: Omit<HelpCenter, "id">) {
  const centerId = "hc-" + Date.now().toString(36);
  if (await canPersist()) {
    const c = await HelpCenterModel.create({ centerId, ...data });
    return {
      id: c.centerId,
      name: c.name,
      type: c.type,
      district: c.district,
      address: c.address,
      phone: c.phone,
      hours: c.hours,
    };
  }
  const item: HelpCenter = { id: centerId, ...data };
  mem.helpCenters.push(item);
  return item;
}

export async function dbGetStats() {
  const mongoConnected = await isMongoReady();
  const cloudinaryConfigured = Boolean(
    (process.env.CLOUDINARY_CLOUD_NAME || "").trim() &&
      (process.env.CLOUDINARY_API_KEY || "").trim() &&
      (process.env.CLOUDINARY_API_SECRET || "").trim()
  );

  if (mongoConnected) {
    const [totalReports, resolvedReports, referredReports, schemesCount, helpCentersCount, usersCount] =
      await Promise.all([
        ReportModel.countDocuments(),
        ReportModel.countDocuments({ status: "Resolved" }),
        ReportModel.countDocuments({ status: "Referred" }),
        SchemeModel.countDocuments(),
        HelpCenterModel.countDocuments(),
        UserModel.countDocuments(),
      ]);
    return {
      connected: true,
      mode: "mongodb-atlas" as const,
      database: "amar_odhikar",
      dbError: null,
      cloudinaryConfigured,
      counts: {
        totalReports,
        resolvedReports,
        referredReports,
        schemesCount,
        helpCentersCount,
        usersCount,
      },
    };
  }

  return {
    connected: false,
    mode: "server-fallback" as const,
    database: "amar_odhikar",
    dbError: getLastDbError(),
    cloudinaryConfigured,
    counts: {
      totalReports: mem.reports.length,
      resolvedReports: mem.reports.filter((r) => r.status === "Resolved").length,
      referredReports: mem.reports.filter((r) => r.status === "Referred").length,
      schemesCount: schemes.length,
      helpCentersCount: mem.helpCenters.length,
      usersCount: mem.users.length,
    },
  };
}

export async function dbDeleteHelpCenter(id: string): Promise<boolean> {
  if (await canPersist()) return (await HelpCenterModel.deleteOne({ centerId: id })).deletedCount > 0;
  const before = mem.helpCenters.length;
  mem.helpCenters = mem.helpCenters.filter((h) => h.id !== id);
  return mem.helpCenters.length < before;
}

export async function dbListVolunteers(): Promise<{ name: string; email: string }[]> {
  const list = (await isMongoReady()) ? await UserModel.find({ role: "volunteer" }).sort({ name: 1 }).lean() : mem.users.filter((u) => u.role === "volunteer");
  return list.map((u) => ({ name: u.name, email: u.email }));
}

export async function dbDeleteVolunteer(email: string): Promise<boolean> {
  if (await canPersist()) return (await UserModel.deleteOne({ email, role: "volunteer" })).deletedCount > 0;
  const before = mem.users.length;
  mem.users = mem.users.filter((u) => !(u.email === email && u.role === "volunteer"));
  return mem.users.length < before;
}

export async function dbSetPassword(email: string, passwordHash: string) {
  if (await canPersist()) await UserModel.updateOne({ email }, { $set: { passwordHash } });
  else {
    const u = mem.users.find((x) => x.email === email);
    if (u) u.passwordHash = passwordHash;
  }
}
