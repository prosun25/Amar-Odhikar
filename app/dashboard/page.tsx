"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Megaphone, SearchCheck, ArrowRight, Trash2 } from "lucide-react";
import { currentUser, syncSession, getSaved, toggleSaved, listReports, type User, type Report } from "@/lib/store";
import { schemes } from "@/lib/schemes";
import { StatusBadge, categoryStyle } from "@/components/ui";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    const cached = currentUser();
    if (cached) {
      setUser(cached);
      setSaved(getSaved());
    }
    syncSession().then((u) => {
      if (!u) return router.replace("/login");
      setUser(u);
      setSaved(u.savedSchemes ?? getSaved());
    });
    listReports().then((r) => setReports(r.slice(0, 4)));
  }, [router]);

  if (!user) return null;
  const savedSchemes = schemes.filter((s) => saved.includes(s.id));

  return (
    <div className="container-x py-10">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-teal-600 to-indigo-700 p-8 text-white">
        <div className="bg-grid absolute inset-0 opacity-20" />
        <div className="relative">
          <p className="text-sm text-white/80">Citizen dashboard · Synced to database</p>
          <h1 className="mt-1 text-3xl font-extrabold">Hello, {user.name} 👋</h1>
          <p className="font-bangla text-white/80">স্বাগতম! আপনার সংরক্ষিত সুবিধাসমূহ ও সাম্প্রতিক অভিযোগ।</p>
        </div>
      </div>

      <p className="mt-3 text-right text-sm"><Link href="/account" className="font-semibold text-brand-700 underline">Change password</Link></p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/check", icon: SearchCheck, t: "Check eligibility", c: "from-brand-500 to-teal-500" },
          { href: "/report", icon: Megaphone, t: "Report an issue", c: "from-rose-500 to-pink-500" },
          { href: "/schemes", icon: Bookmark, t: "Browse benefits", c: "from-indigo-500 to-violet-500" },
        ].map((a) => (
          <Link key={a.href} href={a.href} className="card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-glow">
            <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${a.c} text-white`}><a.icon className="h-6 w-6" /></span>
            <span className="flex-1 font-semibold text-slate-800">{a.t}</span>
            <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-brand-600" />
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-bold text-slate-900">Saved benefits ({savedSchemes.length})</h2>
          <div className="mt-4 space-y-3">
            {savedSchemes.map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
                <span className={`h-10 w-1.5 rounded-full bg-gradient-to-b ${categoryStyle[s.category]}`} />
                <Link href={`/schemes/${s.id}`} className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">{s.name}</p>
                  <p className="text-xs text-brand-700">{s.benefit}</p>
                </Link>
                <button onClick={() => setSaved(toggleSaved(s.id))} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {savedSchemes.length === 0 && (
              <p className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                No saved benefits yet. <Link href="/check" className="font-semibold text-brand-700">Run the eligibility checker</Link> and bookmark programmes.
              </p>
            )}
          </div>
        </section>
        <section className="card p-6">
          <h2 className="font-bold text-slate-900">Your recent reports</h2>
          <div className="mt-4 space-y-3">
            {reports.length === 0 && (
              <p className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                No reports yet. Anonymous reports are not linked to your account — use the tracking ID on the Track page.
              </p>
            )}
            {reports.map((r) => (
              <Link key={r.id} href={`/track?id=${r.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 p-3 hover:border-brand-200">
                <div>
                  <p className="font-mono text-xs text-slate-400">{r.id} · {r.district}</p>
                  <p className="text-sm font-semibold text-slate-800">{r.category}</p>
                </div>
                <StatusBadge status={r.status} />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
