"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowRight, Bookmark, BookmarkCheck, Sparkles, CheckCircle2 } from "lucide-react";
import { schemes, categories } from "@/lib/schemes";
import { PageHeader, categoryStyle } from "@/components/ui";
import { getSaved, toggleSaved } from "@/lib/store";

export default function SchemesPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("All");
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    setSaved(getSaved());
  }, []);

  const list = schemes.filter(
    (s) =>
      (cat === "All" || s.category === cat) &&
      (s.name + s.nameBn + s.summary + s.ministry).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <>
      <PageHeader
        eyebrow="Benefits directory · সুবিধাসমূহ"
        title="Social-protection programmes"
        bn="সরকারি সামাজিক সুরক্ষা ও আইনি সহায়তা কর্মসূচি"
        desc="Browse government allowances, education stipends, food programmes and free legal aid — with transparent eligibility rules, document checklists and official application channels."
      >
        <div className="mt-8 flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative max-w-xl flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search e.g. widow, disability, tea, ভাতা…"
                className="input !rounded-2xl !py-3.5 pl-12 shadow-soft"
                aria-label="Search programmes"
              />
            </div>
            <Link href="/check" className="btn-primary !py-3.5">
              <Sparkles className="h-4 w-4" /> Auto-match my benefits
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {["All", ...categories].map((c) => {
              const count = c === "All" ? schemes.length : schemes.filter((s) => s.category === c).length;
              return (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    cat === c ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300"
                  }`}
                >
                  <span>{c}</span>
                  <span className={`rounded-full px-1.5 py-0.5 text-[11px] ${cat === c ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </PageHeader>

      <section className="container-x">
        {/* Visual Inclusion Banner */}
        <div className="mb-8 grid items-center gap-6 overflow-hidden rounded-3xl bg-slate-950 text-white md:grid-cols-12">
          <div className="relative h-48 w-full md:col-span-4 md:h-full">
            <Image
              src="/images/story-teaworker.jpg"
              alt="Bangladeshi tea-garden women workers smiling in Sylhet"
              width={560}
              height={360}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-8 md:col-span-8">
            <span className="chip bg-brand-500/20 text-brand-300 ring-1 ring-brand-400/30">
              <CheckCircle2 className="h-3.5 w-3.5" /> Zero Application Fee Guarantee
            </span>
            <h2 className="mt-3 text-xl font-extrabold sm:text-2xl">
              Every programme listed below is 100% free to apply for.
            </h2>
            <p className="mt-1 font-bangla text-sm text-slate-300">
              সকল ভাতা ও উপবৃত্তির আবেদন সম্পূর্ণ বিনামূল্যে করা যায় — কোনো মধ্যস্বত্বভোগী বা দালালকে টাকা দেবেন না।
            </p>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between text-sm text-slate-500">
          <p>Showing <strong>{list.length}</strong> of {schemes.length} programmes</p>
          {saved.length > 0 && <p className="font-semibold text-brand-700">{saved.length} bookmarked</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => {
            const isSaved = saved.includes(s.id);
            return (
              <div key={s.id} className="card group flex flex-col p-6 transition hover:-translate-y-1 hover:shadow-glow">
                <div className="flex items-center justify-between gap-2">
                  <span className={`chip w-fit bg-gradient-to-r ${categoryStyle[s.category]} text-white`}>{s.category}</span>
                  <button
                    type="button"
                    onClick={() => setSaved(toggleSaved(s.id))}
                    className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600"
                    aria-label={isSaved ? "Remove bookmark" : "Bookmark programme"}
                    title={isSaved ? "Saved" : "Save programme"}
                  >
                    {isSaved ? <BookmarkCheck className="h-5 w-5 text-brand-600" /> : <Bookmark className="h-5 w-5" />}
                  </button>
                </div>

                <Link href={`/schemes/${s.id}`} className="mt-3 block flex-1">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-700">{s.name}</h3>
                  <p className="font-bangla text-sm text-slate-500">{s.nameBn}</p>
                  <p className="mt-3 text-sm text-slate-600">{s.summary}</p>
                  <p className="mt-2 text-xs text-slate-400">{s.ministry}</p>
                </Link>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="font-extrabold text-brand-700">{s.benefit}</span>
                  <Link href={`/schemes/${s.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 group-hover:text-brand-700">
                    Details &amp; docs <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
        {list.length === 0 && <p className="card p-10 text-center text-slate-500">No programmes match your search.</p>}
      </section>
    </>
  );
}
