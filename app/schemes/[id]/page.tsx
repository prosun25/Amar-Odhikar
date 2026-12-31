import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileText, ListOrdered, Building2, ExternalLink, Phone, SearchCheck } from "lucide-react";
import { getScheme, schemes } from "@/lib/schemes";
import { categoryStyle } from "@/components/ui";

export function generateStaticParams() {
  return schemes.map((s) => ({ id: s.id }));
}

export default async function SchemeDetail({ params }: { params: Promise<{ id: string }> }) {
  const s = getScheme((await params).id);
  if (!s) notFound();

  return (
    <div className="container-x py-10">
      <Link href="/schemes" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> All programmes
      </Link>

      <div className={`relative mt-5 overflow-hidden rounded-[2rem] bg-gradient-to-br ${categoryStyle[s.category]} p-8 text-white sm:p-12`}>
        <div className="bg-grid absolute inset-0 opacity-20" />
        <div className="relative">
          <span className="chip bg-white/20 text-white">{s.category}</span>
          <h1 className="mt-4 text-3xl font-extrabold sm:text-5xl">{s.name}</h1>
          <p className="mt-2 font-bangla text-xl text-white/85">{s.nameBn}</p>
          <p className="mt-4 max-w-2xl text-white/90">{s.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="rounded-2xl bg-white/20 px-4 py-2 text-lg font-extrabold backdrop-blur">{s.benefit}</span>
            <span className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2 text-sm backdrop-blur"><Building2 className="h-4 w-4" /> {s.ministry}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900"><CheckCircle2 className="h-5 w-5 text-brand-600" /> Who is eligible</h2>
            <ul className="mt-4 space-y-3">
              {s.criteria.map((c) => (
                <li key={c} className="flex gap-3 text-slate-700"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{c}</li>
              ))}
            </ul>
          </section>
          <section className="card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900"><ListOrdered className="h-5 w-5 text-brand-600" /> How to apply</h2>
            <ol className="mt-5 space-y-4">
              {s.howToApply.map((h, i) => (
                <li key={h} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700 ring-1 ring-brand-200">{i + 1}</span>
                  <p className="pt-1 text-slate-700">{h}</p>
                </li>
              ))}
            </ol>
            {s.applyUrl && (
              <a href={s.applyUrl} target="_blank" rel="noreferrer" className="btn-primary mt-6">
                Apply on official portal <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-bold text-slate-900"><FileText className="h-5 w-5 text-brand-600" /> Documents checklist</h2>
            <ul className="mt-4 space-y-2">
              {s.documents.map((d) => (
                <li key={d} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                  <input type="checkbox" className="h-4 w-4 accent-brand-600" aria-label={d} /> {d}
                </li>
              ))}
            </ul>
          </section>
          <section className="card bg-slate-950 p-6 text-white">
            <p className="text-sm text-slate-400">Not sure you qualify?</p>
            <Link href="/check" className="btn-primary mt-3 w-full"><SearchCheck className="h-4 w-4" /> Check eligibility</Link>
            <a href="tel:333" className="btn mt-3 w-full border border-white/15 text-white hover:bg-white/10"><Phone className="h-4 w-4" /> Call 333 for info</a>
          </section>
        </aside>
      </div>
    </div>
  );
}
