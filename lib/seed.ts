import bcrypt from "bcryptjs";
import { connectDB } from "./mongodb";
import { UserModel } from "./models/User";
import { ReportModel, type ReportStatusType } from "./models/Report";
import { SchemeModel } from "./models/Scheme";
import { HelpCenterModel } from "./models/HelpCenter";
import { schemes } from "./schemes";
import { helpCenters } from "./helpcenters";
import { envAdmin, isDemoMode } from "./config";

declare global {
  // eslint-disable-next-line no-var
  var _aoSeeded: Promise<void> | undefined;
}

function buildSeedReport(
  trackingId: string,
  category: string,
  description: string,
  district: string,
  location: string,
  status: ReportStatusType,
  daysAgo: number
) {
  const createdAt = new Date(Date.now() - daysAgo * 86400000);
  const flow: ReportStatusType[] = ["Submitted", "Under Review", "Referred", "Resolved"];
  const timeline = flow.slice(0, flow.indexOf(status) + 1).map((s, i) => ({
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
    at: new Date(Date.now() - Math.max(0, daysAgo - i * 2) * 86400000),
  }));

  return {
    trackingId,
    category,
    description,
    district,
    location,
    anonymous: true,
    status,
    createdAt,
    timeline,
  };
}

export async function ensureSeeded(): Promise<void> {
  await connectDB();

  if (!global._aoSeeded) {
    global._aoSeeded = (async () => {
      try {
        const [reportCount, hcCount] = await Promise.all([
          ReportModel.estimatedDocumentCount(),
          HelpCenterModel.estimatedDocumentCount(),
        ]);

        if (isDemoMode() && !(await UserModel.exists({ email: /@amarodhikar\.demo$/ }))) {
          const [cHash, vHash, aHash] = await Promise.all([
            bcrypt.hash("citizen123", 10),
            bcrypt.hash("volunteer123", 10),
            bcrypt.hash("admin123", 10),
          ]);
          await UserModel.insertMany([
            {
              name: "Rahima Begum",
              email: "citizen@amarodhikar.demo",
              passwordHash: cHash,
              role: "citizen",
              savedSchemes: ["old-age-allowance", "widow-allowance", "legal-aid"],
            },
            {
              name: "Tanvir Hasan",
              email: "volunteer@amarodhikar.demo",
              passwordHash: vHash,
              role: "volunteer",
              savedSchemes: [],
            },
            {
              name: "Admin",
              email: "admin@amarodhikar.demo",
              passwordHash: aHash,
              role: "admin",
              savedSchemes: [],
            },
          ]);
        }

        if (isDemoMode() && reportCount === 0) {
          await ReportModel.insertMany([
            buildSeedReport(
              "AO-7K2P9Q",
              "Denied allowance / bribe demanded",
              "Union office broker asked for ৳3,000 to include my elderly mother in the old age allowance list.",
              "Dhaka",
              "Savar, Ashulia",
              "Under Review",
              6
            ),
            buildSeedReport(
              "AO-3M8X1D",
              "Disability access denied",
              "Upazila health complex counter has no wheelchair ramp; persons with disabilities cannot enter the second floor.",
              "Chattogram",
              "Patiya",
              "Referred",
              12
            ),
            buildSeedReport(
              "AO-9T4B6Z",
              "Workplace / wage discrimination",
              "Female daily workers paid ৳150 less than male workers for the exact same shift and workload.",
              "Rajshahi",
              "Paba",
              "Submitted",
              2
            ),
            buildSeedReport(
              "AO-5H1N7C",
              "Caste / ethnicity discrimination",
              "Dalit children were refused equal front-bench seating with other students at a local school.",
              "Khulna",
              "Dumuria",
              "Resolved",
              25
            ),
            buildSeedReport(
              "AO-2R6W3E",
              "Gender / gender identity discrimination",
              "Hijra citizen was turned away when trying to open a mobile banking account for allowance disbursement.",
              "Dhaka",
              "Mirpur",
              "Under Review",
              4
            ),
          ]);
        }

        // Upsert, so corrected amounts and rules also reach databases seeded earlier.
        await SchemeModel.bulkWrite(
          schemes.map(({ id, check: _check, ...rest }) => ({
            updateOne: { filter: { schemeId: id }, update: { $set: rest }, upsert: true },
          }))
        );

        const admin = envAdmin();
        if (admin) {
          const existing = await UserModel.findOne({ email: admin.email });
          // An existing non-admin account with this email is taken over with the configured password.
          if (!existing || existing.role !== "admin") {
            await UserModel.updateOne(
              { email: admin.email },
              { $set: { role: "admin", passwordHash: await bcrypt.hash(admin.password, 10) }, $setOnInsert: { name: "Administrator" } },
              { upsert: true }
            );
          }
        }

        if (hcCount === 0) {
          await HelpCenterModel.insertMany(
            helpCenters.map((h) => ({
              centerId: h.id,
              name: h.name,
              type: h.type,
              district: h.district,
              address: h.address,
              phone: h.phone,
              hours: h.hours,
            }))
          );
        }
      } catch (err) {
        global._aoSeeded = undefined;
        // Another instance seeded at the same moment; its data is already there.
        if ((err as { code?: number }).code !== 11000) throw err;
      }
    })();
  }

  await global._aoSeeded;
}
