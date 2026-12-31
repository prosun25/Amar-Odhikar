"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileWarning, Clock, Send, CheckCircle2, Search, X, Database, Loader2, Paperclip } from "lucide-react";
import {
  currentUser,
  syncSession,
  listReports,
  updateReportStatus,
  getStats,
  type Report,
  type ReportStatus,
  type User,
  type SystemStats,
} from "@/lib/store";
import { StatusBadge } from "@/components/ui";
import AdminTools from "@/components/AdminTools";
import Link from "next/link";

const statuses: ReportStatus[] = ["Submitted", "Under Review", "Referred", "Resolved"];

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [filter, setFilter] = useState<string>("All");
  const [q, setQ] = useState("");
  const [active, setActive] = useState<Report | null>(null);
  const [note, setNote] = useState("");
  const [nextStatus, setNextStatus] = useState<ReportStatus>("Under Review");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const cached = currentUser();
    if (cached && cached.role !== "citizen") setUser(cached);

    syncSession().then((u) => {
      if (!u || u.role === "citizen") {
        router.replace("/login");
        return;
      }
      setUser(u);
      listReports().then(setReports);
      getStats().then(setStats);
    });
  }, [router]);

  const counts = useMemo(
    () => Object.fromEntries(statuses.map((s) => [s, reports.filter((r) => r.status === s).length])),
    [reports]
  );
  const byCategory = useMemo(() => {
    const m: Record<string, number> = {};
    reports.forEach((r) => (m[r.category] = (m[r.category] ?? 0) + 1));
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [reports]);
  const max = Math.max(1, ...byCategory.map((c) => c[1]));

  const list = reports.filter(
    (r) =>
      (filter === "All" || r.status === filter) &&
      (r.id + r.category + r.district + r.description).toLowerCase().includes(q.toLowerCase())
  );

  async function save() {
    if (!active) return;
    setSaving(true);
    setSaveError("");
    try {
      const next = await updateReportStatus(
        active.id,
        nextStatus,
        note || `Status changed to ${nextStatus} by ${user?.name}.`
      );
      setReports(next);
      setActive(null);
      setNote("");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setSaving(false);
    }
  }

  if (!user) return null;

  const cards = [
    { l: "New", v: counts["Submitted"], icon: FileWarning, c: "from-slate-500 to-slate-700" },
    { l: "Under review", v: counts["Under Review"], icon: Clock, c: "from-amber-400 to-orange-500" },
    { l: "Referred", v: counts["Referred"], icon: Send, c: "from-indigo-500 to-violet-500" },
    { l: "Resolved", v: counts["Resolved"], icon: CheckCircle2, c: "from-brand-500 to-teal-500" },
  ];

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand-700">{user.role === "admin" ? "Admin" : "Volunteer"} console</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Case management</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {stats && (
            <span
              className={`chip ring-1 ${
                stats.connected
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                  : "bg-amber-50 text-amber-800 ring-amber-200"
              }`}
              title={stats.dbError || "MongoDB Atlas connected"}
            >
              <Database className="h-3.5 w-3.5" />
              {stats.connected ? "MongoDB Atlas Connected" : "Fallback DB (Whitelist IP 0.0.0.0/0 in Atlas)"}
            </span>
          )}
          <span className="text-slate-500">Signed in as {user.email}</span>
          <Link href="/account" className="font-semibold text-brand-700 underline">Change password</Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.l} className="card p-5">
            <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${c.c} text-white`}><c.icon className="h-5 w-5" /></span>
            <p className="mt-4 text-3xl font-extrabold text-slate-900">{c.v}</p>
            <p className="text-sm text-slate-500">{c.l}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card overflow-hidden lg:col-span-2">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reports…" className="input !py-2.5 pl-10" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["All", ...statuses].map((s) => (
                <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${filter === s ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        {r.id}
                        {r.evidenceUrl && <Paperclip className="h-3 w-3 text-brand-600" aria-label="Has evidence" />}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{r.category}</td>
                    <td className="px-4 py-3 text-slate-500">{r.district}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          setActive(r);
                          setNextStatus(statuses[Math.min(3, statuses.indexOf(r.status) + 1)]);
                        }}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No reports.</p>}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-bold text-slate-900">Reports by category</h2>
          <div className="mt-5 space-y-4">
            {byCategory.map(([c, n]) => (
              <div key={c}>
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700">{c}</span>
                  <span className="font-bold text-slate-900">{n}</span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-indigo-500" style={{ width: `${(n / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {user.role === "admin" && !user.email.endsWith("@amarodhikar.demo") && <AdminTools />}

      {active && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-sm font-bold text-slate-500">{active.id}</p>
                <h3 className="text-lg font-bold text-slate-900">{active.category}</h3>
              </div>
              <button onClick={() => setActive(null)} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">{active.description}</p>
            <p className="mt-2 text-xs text-slate-500">
              {active.location ? `${active.location}, ` : ""}{active.district} ·{" "}
              {active.anonymous ? "Anonymous reporter" : `${active.name || "Named"} (${active.phone || "no phone"})`}
            </p>
            {active.evidenceUrl && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-500">Attached Evidence</p>
                <a href={active.evidenceUrl} target="_blank" rel="noreferrer" className="mt-1.5 block overflow-hidden rounded-2xl border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={active.evidenceUrl} alt="Evidence" className="h-44 w-full object-cover" />
                </a>
              </div>
            )}
            <label className="label mt-5">Update status</label>
            <div className="grid grid-cols-2 gap-2">
              {statuses.map((s) => (
                <button key={s} onClick={() => setNextStatus(s)} className={`rounded-xl border-2 px-3 py-2 text-sm font-semibold ${nextStatus === s ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600"}`}>{s}</button>
              ))}
            </div>
            <label htmlFor="note" className="label mt-4">Note (visible to reporter on timeline)</label>
            <textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="input resize-none" placeholder="e.g. Referred to District Legal Aid Office, Dhaka." />
            {saveError && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700" role="alert">{saveError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setActive(null)} className="btn-ghost">Cancel</button>
              <button onClick={save} disabled={saving} className="btn-primary">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
