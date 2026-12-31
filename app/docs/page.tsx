"use client";
import JudgeInfo from "./JudgeInfo";
import { useDemoMode } from "@/lib/useDemoMode";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Database, KeyRound, CheckCircle2, AlertCircle, Layers, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { demoUsers, getStats, type SystemStats } from "@/lib/store";

export default function DocsPage() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const demo = useDemoMode();

  useEffect(() => {
    getStats().then(setStats);
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Public Documentation · SEU CS Spark'26"
        title="Amar Odhikar — Project Documentation"
        bn="ডোমেইন বি · এসডিজি ১০ (লক্ষ্যমাত্রা ১০.২ — সকলের সামাজিক, অর্থনৈতিক ও রাজনৈতিক অন্তর্ভুক্তি)"
        desc="Complete judge reference covering domain alignment, intended users, working features, live database architecture, and declared limitations."
      />

      <div className="container-x space-y-8">
        {/* LIVE SYSTEM STATUS */}
        <section className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900 text-white">
                <Database className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Live Backend &amp; Database Status</h2>
                <p className="text-xs text-slate-500">Next.js 16 App Router API · Mongoose · JWT Auth · Cloudinary Evidence Upload</p>
              </div>
            </div>
            {stats ? (
              <span
                className={`chip ring-1 ${
                  stats.connected
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                    : "bg-amber-50 text-amber-800 ring-amber-200"
                }`}
              >
                {stats.connected ? "● MongoDB Atlas Live" : "● Server Fallback Active"}
              </span>
            ) : (
              <span className="chip bg-slate-100 text-slate-600">Checking API…</span>
            )}
          </div>

          {stats && !stats.connected && stats.dbError && (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <strong>Atlas Network Access Tip:</strong> To enable direct cloud persistence on MongoDB Atlas, open{" "}
              <strong>MongoDB Atlas → Network Access → Add IP Address → Allow Access from Anywhere (0.0.0.0/0)</strong>.
              Until then, the Next.js server fallback handles all API requests seamlessly.
            </div>
          )}

          {stats?.counts && (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                ["Programmes in DB", stats.counts.schemesCount],
                ["Help Centres in DB", stats.counts.helpCentersCount],
                ["Total Reports", stats.counts.totalReports],
                ["Resolved Cases", stats.counts.resolvedReports],
                ["Registered Accounts", stats.counts.usersCount],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-2xl bg-slate-50 p-3.5">
                  <p className="text-2xl font-extrabold text-slate-900">{val}</p>
                  <p className="text-xs text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* DEMO CREDENTIALS (REQUIRED BY HACKATHON BRIEF) */}
        {demo && <section className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-teal-500 text-white">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Pre-Created Demo Credentials</h2>
                <p className="text-xs text-slate-500">No personal sign-up required — test all roles directly via /login</p>
              </div>
            </div>
            <Link href="/login" className="btn-primary !py-2">
              Open Demo Login <ExternalLink className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="rounded-l-xl px-4 py-3">Role</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Password</th>
                  <th className="rounded-r-xl px-4 py-3">Capabilities</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {demoUsers.map((u) => (
                  <tr key={u.email}>
                    <td className="px-4 py-3 font-bold capitalize text-slate-900">{u.role}</td>
                    <td className="px-4 py-3 font-mono text-xs text-brand-700">{u.email}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">{u.password}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {u.role === "citizen"
                        ? "Bookmark eligible programmes to DB, view citizen dashboard, track reports"
                        : u.role === "volunteer"
                        ? "Access /admin case triage console, verify reports, refer to NLASO & update status"
                        : "Full /admin case management console, category analytics, help-centre management"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>}

        {/* DOMAIN, PROBLEM, USERS, FEATURES */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Layers className="h-5 w-5 text-brand-600" /> Domain &amp; Problem Statement
            </h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="font-bold text-slate-800">Chosen Domain &amp; UN Target</dt>
                <dd className="mt-1 text-slate-600">
                  <strong>Domain B — SDG 10: Reduced Inequalities · Target 10.2</strong> (By 2030, empower and promote the social, economic and political inclusion of all, irrespective of age, sex, disability, race, ethnicity, origin, religion or economic or other status).
                </dd>
              </div>
              <div>
                <dt className="font-bold text-slate-800">Intended Users</dt>
                <dd className="mt-1 text-slate-600">
                  Low-income elderly citizens, widowed/deserted women, persons with disabilities, Hijra/third-gender citizens, Dalit, Bede &amp; tea-garden families — as well as Union Digital Centre (UDC) operators, paralegals, and NGO volunteers assisting citizens offline.
                </dd>
              </div>
              <div>
                <dt className="font-bold text-slate-800">Real-World Problem &amp; Solution</dt>
                <dd className="mt-1 text-slate-600">
                  Eligible marginalised citizens frequently miss out on safety-net allowances due to complex rules, lack of plain-language checklists, middleman fee demands, and unawareness of free government legal aid (NLASO 16430). Amar Odhikar provides a zero-login 60-second eligibility engine, bilingual &amp; audio-assisted rights education, anonymous discrimination reporting with photo evidence, and a volunteer/admin referral workflow.
                </dd>
              </div>
            </dl>
          </section>

          <section className="card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <CheckCircle2 className="h-5 w-5 text-brand-600" /> Working Features &amp; Limitations
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>• <strong>4-Step Eligibility Engine (`/check`):</strong> Rule-based matching across 11 safety-net &amp; legal schemes + 1-click citizen presets, audio read-aloud, and printable checklists.</li>
              <li>• <strong>Anonymous Discrimination Reporting (`/report`):</strong> Generates private `AO-XXXXXX` tracking IDs, supports photo evidence uploads (`/api/upload`), and persists to MongoDB (`/api/reports`).</li>
              <li>• <strong>Case Tracking &amp; Triage (`/track` &amp; `/admin`):</strong> Live 4-stage timeline (`Submitted` → `Under Review` → `Referred` → `Resolved`) with JWT-protected Volunteer &amp; Admin updates.</li>
              <li>• <strong>Benefits, Legal Rights &amp; Help Directory (`/schemes`, `/rights`, `/help`):</strong> Searchable schemes, constitutional protections, and 1-tap hotlines (`16430`, `109`, `333`, `999`).</li>
              <li>• <strong>Accessibility Toolbar:</strong> Dynamic text scaling, high-contrast mode, Web Speech audio helper, and English + বাংলা labels.</li>
            </ul>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              <p className="flex items-center gap-1.5 font-bold text-slate-800">
                <AlertCircle className="h-4 w-4 text-amber-600" /> Known Limitations &amp; Simulated Data
              </p>
              <ul className="mt-2 space-y-1">
                <li>• Citizen stories are illustrative examples. Sample reports and sample help-centre entries appear only in demo mode.</li>
                <li>• Allowance amounts and income thresholds are indicative summaries of public DSS/MoWCA guidelines; official disbursement requires verification by local government offices.</li>
                <li>• Does not submit directly into government MIS portals (`mis.bhata.gov.bd`), instead linking users to official portals with complete document checklists.</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
      <JudgeInfo />
    </>
  );
}
