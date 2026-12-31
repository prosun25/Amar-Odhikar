"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Circle, CheckCircle2, MapPin, Calendar, Loader2, Paperclip } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/ui";
import { getReport, type Report } from "@/lib/store";
import { useDemoMode } from "@/lib/useDemoMode";

const flow = ["Submitted", "Under Review", "Referred", "Resolved"] as const;

function Tracker() {
  const params = useSearchParams();
  const [id, setId] = useState(params.get("id") ?? "");
  const [report, setReport] = useState<Report | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const demo = useDemoMode();

  async function lookup(v = id) {
    if (!v.trim()) return;
    setLoading(true);
    setError("");
    try {
      setReport((await getReport(v)) ?? null);
    } catch (err) {
      setReport(undefined);
      setError(err instanceof Error ? err.message : "Could not load the report.");
    }
    setLoading(false);
  }

  useEffect(() => {
    const q = params.get("id");
    if (q) lookup(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const idx = report ? flow.indexOf(report.status) : -1;

  return (
    <>
      <PageHeader eyebrow="Track report · ট্র্যাক" title="Where is my report?" bn="আমার অভিযোগের বর্তমান অবস্থা" desc="Enter the private tracking ID you received when submitting your report.">
        <form onSubmit={(e) => { e.preventDefault(); lookup(); }} className="mt-8 flex max-w-xl gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input value={id} onChange={(e) => setId(e.target.value)} placeholder="AO-XXXXXX" className="input !py-3.5 pl-12 font-mono uppercase shadow-soft" aria-label="Tracking ID" />
          </div>
          <button className="btn-primary" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Track"}
          </button>
        </form>
        {demo && <p className="mt-3 text-xs text-slate-500">
          Try sample IDs:{" "}
          {["AO-7K2P9Q", "AO-3M8X1D", "AO-5H1N7C"].map((sample, i) => (
            <span key={sample}>
              {i > 0 && " · "}
              <button
                type="button"
                className="font-mono font-semibold text-brand-700 underline"
                onClick={() => { setId(sample); lookup(sample); }}
              >
                {sample}
              </button>
            </span>
          ))}
        </p>}
      </PageHeader>

      <section className="container-x">
        {error && <div className="card p-6 text-center text-rose-700" role="alert">{error}</div>}
        {report === null && !loading && (
          <div className="card p-10 text-center text-slate-600">No report found with that ID. Please check the code and try again.</div>
        )}
        {report && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card p-6 sm:p-8 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-xl font-extrabold text-slate-900">{report.id}</p>
                <StatusBadge status={report.status} />
              </div>
              {/* Progress */}
              <div className="mt-8 grid grid-cols-4 gap-2">
                {flow.map((s, i) => (
                  <div key={s} className="text-center">
                    <div className={`mx-auto grid h-10 w-10 place-items-center rounded-full ${i <= idx ? "bg-gradient-to-br from-brand-500 to-teal-500 text-white shadow-glow" : "bg-slate-100 text-slate-300"}`}>
                      {i <= idx ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                    </div>
                    <p className={`mt-2 text-xs font-semibold ${i <= idx ? "text-brand-700" : "text-slate-400"}`}>{s}</p>
                  </div>
                ))}
              </div>
              <h3 className="mt-10 font-bold text-slate-900">Case Timeline</h3>
              <ol className="relative mt-4 border-l-2 border-slate-100 pl-6">
                {[...report.timeline].reverse().map((t, i) => (
                  <li key={i} className="relative pb-6 last:pb-0">
                    <span className="absolute -left-[31px] top-1 h-4 w-4 rounded-full border-4 border-white bg-brand-500 ring-2 ring-brand-200" />
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-800">{t.status}</p>
                      {t.updatedBy && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">{t.updatedBy}</span>}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">{t.note}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{new Date(t.at).toLocaleString()}</p>
                  </li>
                ))}
              </ol>
            </div>
            <aside className="card h-fit p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Category</p>
              <p className="mt-1 font-semibold text-slate-800">{report.category}</p>
              <p className="mt-4 flex items-center gap-2 text-sm text-slate-600"><MapPin className="h-4 w-4 text-brand-600" /> {report.location ? `${report.location}, ` : ""}{report.district}</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-600"><Calendar className="h-4 w-4 text-slate-400" /> {new Date(report.createdAt).toLocaleDateString()}</p>
              <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">{report.description}</p>
              {report.evidenceUrl && (
                <div className="mt-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    <Paperclip className="h-3.5 w-3.5" /> Attached Evidence
                  </p>
                  <a href={report.evidenceUrl} target="_blank" rel="noreferrer" className="mt-2 block overflow-hidden rounded-2xl border border-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={report.evidenceUrl} alt="Report evidence" className="h-44 w-full object-cover" />
                  </a>
                </div>
              )}
            </aside>
          </div>
        )}
      </section>
    </>
  );
}

export default function TrackPage() {
  return (
    <Suspense>
      <Tracker />
    </Suspense>
  );
}
