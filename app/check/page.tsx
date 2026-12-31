"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileText,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  Megaphone,
  Printer,
  UserCheck,
  Phone,
} from "lucide-react";
import { evaluate, monthlyCash, type Profile } from "@/lib/schemes";
import { categoryStyle } from "@/components/ui";
import { getSaved, toggleSaved } from "@/lib/store";
import AudioHelper from "@/components/AudioHelper";

const initial: Profile = {
  age: 30,
  gender: "female",
  disability: false,
  maritalStatus: "married",
  pregnant: false,
  student: false,
  annualIncome: 40000,
  community: "none",
  area: "rural",
};

const presets: { label: string; bn: string; emoji: string; profile: Profile }[] = [
  {
    label: "Rural Elderly Widow (64)",
    bn: "গ্রামের বয়স্ক বিধবা",
    emoji: "👵",
    profile: { age: 64, gender: "female", disability: false, maritalStatus: "widowed", pregnant: false, student: false, annualIncome: 9000, community: "none", area: "rural" },
  },
  {
    label: "Student with Disability (19)",
    bn: "প্রতিবন্ধী শিক্ষার্থী",
    emoji: "♿",
    profile: { age: 19, gender: "male", disability: true, maritalStatus: "single", pregnant: false, student: true, annualIncome: 28000, community: "none", area: "urban" },
  },
  {
    label: "Pregnant Mother (25)",
    bn: "গর্ভবতী মা",
    emoji: "🤰",
    profile: { age: 25, gender: "female", disability: false, maritalStatus: "married", pregnant: true, student: false, annualIncome: 48000, community: "none", area: "rural" },
  },
  {
    label: "Tea-Garden Worker (38)",
    bn: "চা শ্রমিক পরিবার",
    emoji: "🍃",
    profile: { age: 38, gender: "female", disability: false, maritalStatus: "married", pregnant: false, student: false, annualIncome: 42000, community: "tea", area: "rural" },
  },
  {
    label: "Hijra Citizen (29)",
    bn: "হিজড়া জনগোষ্ঠী",
    emoji: "🏳️‍⚧️",
    profile: { age: 29, gender: "third", disability: false, maritalStatus: "single", pregnant: false, student: false, annualIncome: 30000, community: "hijra", area: "urban" },
  },
];

const steps = [
  { t: "About you", bn: "আপনার পরিচয়" },
  { t: "Your situation", bn: "আপনার অবস্থা" },
  { t: "Income & area", bn: "আয় ও এলাকা" },
  { t: "Community", bn: "জনগোষ্ঠী" },
];

function Option({ active, onClick, children, sub }: { active: boolean; onClick: () => void; children: React.ReactNode; sub?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-2xl border-2 p-4 text-left transition ${active ? "border-brand-500 bg-brand-50 shadow-glow" : "border-slate-200 bg-white hover:border-slate-300"}`}
    >
      <span className="block font-semibold text-slate-900">{children}</span>
      {sub && <span className="mt-0.5 block font-bangla text-sm text-slate-500">{sub}</span>}
    </button>
  );
}

function YesNo({ label, bn, value, onChange }: { label: string; bn: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold text-slate-800">{label}</p>
        <p className="font-bangla text-sm text-slate-500">{bn}</p>
      </div>
      <div className="flex gap-2">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            onClick={() => onChange(v)}
            aria-pressed={value === v}
            className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${value === v ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300"}`}
          >
            {v ? "Yes / হ্যাঁ" : "No / না"}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function CheckPage() {
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>(initial);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState<string[]>(() => (typeof window !== "undefined" ? getSaved() : []));
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));

  const results = useMemo(() => evaluate(p), [p]);
  const eligible = results.filter((r) => r.eligible);
  const notEligible = results.filter((r) => !r.eligible);
  const monthly = monthlyCash(p);

  const summarySpeech = `You match ${eligible.length} social protection programmes. ${eligible
    .map((e) => `${e.scheme.name}, benefit ${e.scheme.benefit}.`)
    .join(" ")} Remember: applications are 100 percent free.`;

  if (done) {
    return (
      <div className="container-x py-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-teal-600 to-indigo-700 p-8 text-white sm:p-12">
          <div className="bg-grid absolute inset-0 opacity-20" />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="chip bg-white/15 text-white"><Sparkles className="h-3.5 w-3.5" /> Personalised entitlement report</span>
              <h1 className="mt-4 text-3xl font-extrabold sm:text-5xl">
                You match {eligible.length} {eligible.length === 1 ? "programme" : "programmes"}
              </h1>
              <p className="mt-2 font-bangla text-brand-100">আপনি {eligible.length}টি সরকারি সুরক্ষা কর্মসূচির জন্য যোগ্য হতে পারেন</p>
              <div className="mt-5 flex flex-wrap items-center gap-2.5 print:hidden">
                <AudioHelper text={summarySpeech} label="Read results aloud" />
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur hover:bg-white/25"
                >
                  <Printer className="h-3.5 w-3.5" /> Print checklist
                </button>
              </div>
            </div>
            {monthly > 0 && (
              <div className="rounded-3xl border border-white/20 bg-white/15 p-5 backdrop-blur">
                <p className="text-sm text-white/80">Estimated direct cash support</p>
                <p className="text-3xl font-extrabold">৳{(monthly * 12).toLocaleString()}<span className="text-base font-medium">/year</span></p>
                <p className="mt-1 text-xs text-brand-100">≈ ৳{monthly.toLocaleString()}/month via G2P mobile banking</p>
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          You can normally receive only one regular government allowance at a time, so the estimate counts the highest one.
          <span className="block font-bangla">সাধারণত একজন একসাথে একটি নিয়মিত সরকারি ভাতাই পান। চূড়ান্ত যোগ্যতা সমাজসেবা অফিস যাচাই করবে।</span>
        </p>

        {/* Next-steps guidance banner */}
        <div className="mt-6 grid gap-4 rounded-3xl border border-brand-200 bg-brand-50/70 p-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Step 1 · Prepare papers</p>
            <p className="mt-1 text-sm text-slate-700">Gather your NID / Birth Certificate, passport photo, and an active mobile banking number in your name.</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Step 2 · Apply free</p>
            <p className="mt-1 text-sm text-slate-700">Apply online or at your Union Digital Centre / Upazila Social Services Office. Pay <strong>৳0</strong> to brokers.</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Step 3 · Need help?</p>
            <p className="mt-1 text-sm text-slate-700">Call <strong>333</strong> for government service support or <strong>16430</strong> for free legal aid if denied unfairly.</p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {eligible.map(({ scheme: s, reason }) => (
            <div key={s.id} className="card flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <span className={`chip bg-gradient-to-r ${categoryStyle[s.category]} text-white`}>{s.category}</span>
                <button
                  onClick={() => setSaved(toggleSaved(s.id))}
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600 print:hidden"
                  aria-label={saved.includes(s.id) ? "Remove from saved" : "Save programme"}
                >
                  {saved.includes(s.id) ? <BookmarkCheck className="h-5 w-5 text-brand-600" /> : <Bookmark className="h-5 w-5" />}
                </button>
              </div>
              <h3 className="mt-3 text-xl font-bold text-slate-900">{s.name}</h3>
              <p className="font-bangla text-sm text-slate-500">{s.nameBn}</p>
              <p className="mt-3 flex items-start gap-2 text-sm text-emerald-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {reason}
              </p>
              <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><FileText className="h-3.5 w-3.5" /> Documents needed</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {s.documents.map((d) => (
                    <li key={d} className="rounded-lg bg-white px-2.5 py-1 text-xs text-slate-700 ring-1 ring-slate-200">{d}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-auto flex items-center justify-between pt-5">
                <span className="text-lg font-extrabold text-brand-700">{s.benefit}</span>
                <Link href={`/schemes/${s.id}`} className="btn-dark !py-2 print:hidden">
                  How to apply <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
          {eligible.length === 0 && (
            <div className="card p-8 text-center lg:col-span-2">
              <p className="text-lg font-semibold text-slate-800">No direct matches found.</p>
              <p className="mt-2 text-slate-600">You can still get free advice from the legal aid hotline 16430 or visit a help centre.</p>
              <div className="mt-5 flex justify-center gap-3">
                <Link href="/help" className="btn-primary">Find help near me</Link>
                <a href="tel:16430" className="btn-ghost"><Phone className="h-4 w-4" /> Call 16430</a>
              </div>
            </div>
          )}
        </div>

        <details className="card mt-8 p-6 print:hidden">
          <summary className="cursor-pointer font-semibold text-slate-800">Why am I not eligible for the other {notEligible.length} programmes?</summary>
          <ul className="mt-4 divide-y divide-slate-100">
            {notEligible.map(({ scheme: s, reason }) => (
              <li key={s.id} className="flex items-start gap-3 py-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />
                <div>
                  <p className="font-medium text-slate-800">{s.name}</p>
                  <p className="text-sm text-slate-500">{reason}</p>
                </div>
              </li>
            ))}
          </ul>
        </details>

        <div className="mt-8 flex flex-wrap gap-3 print:hidden">
          <button onClick={() => { setDone(false); setStep(0); }} className="btn-ghost"><RotateCcw className="h-4 w-4" /> Check again</button>
          <Link href="/report" className="btn-ghost"><Megaphone className="h-4 w-4" /> Denied a benefit? Report it</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">Eligibility checker · যোগ্যতা যাচাই</span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Find benefits you&apos;re entitled to</h1>
          <p className="mt-2 text-slate-600">No sign-up. No NID. Your answers stay private on your device.</p>
        </div>

        {/* 1-Click Citizen Persona Presets */}
        <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <UserCheck className="h-3.5 w-3.5 text-brand-600" /> Quick-fill sample citizen profile (or answer step-by-step below)
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {presets.map((pr) => (
              <button
                key={pr.label}
                type="button"
                onClick={() => {
                  setP(pr.profile);
                  setDone(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-left text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
              >
                <span className="text-base" aria-hidden>{pr.emoji}</span>
                <span>
                  <span className="block">{pr.label}</span>
                  <span className="block font-bangla text-[11px] font-normal text-slate-500">{pr.bn}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Stepper */}
        <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Progress">
          {steps.map((s, i) => (
            <li key={s.t}>
              <div className={`h-1.5 rounded-full transition-all ${i <= step ? "bg-gradient-to-r from-brand-500 to-teal-400" : "bg-slate-200"}`} />
              <p className={`mt-2 hidden text-xs font-semibold sm:block ${i <= step ? "text-brand-700" : "text-slate-400"}`}>{s.t}</p>
            </li>
          ))}
        </ol>

        <div className="card mt-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Step {step + 1} of {steps.length}: {steps[step].t}
              </h2>
              <p className="font-bangla text-sm text-slate-500">{steps[step].bn}</p>
            </div>
            <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">
              <Sparkles className="h-3.5 w-3.5" /> {eligible.length} matching right now
            </span>
          </div>

          <div className="mt-6 space-y-6">
            {step === 0 && (
              <>
                <div>
                  <label htmlFor="age" className="label">Age / বয়স: <span className="text-brand-700">{p.age} years</span></label>
                  <input id="age" type="range" min={0} max={100} value={p.age} onChange={(e) => set("age", Number(e.target.value))} className="w-full accent-brand-600" />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[16, 24, 35, 52, 63, 70].map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => set("age", a)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${p.age === a ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-slate-600 ring-slate-200"}`}
                      >
                        {a} yrs
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="label">Gender / লিঙ্গ</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Option active={p.gender === "female"} onClick={() => set("gender", "female")} sub="নারী">Female</Option>
                    <Option active={p.gender === "male"} onClick={() => set("gender", "male")} sub="পুরুষ">Male</Option>
                    <Option active={p.gender === "third"} onClick={() => set("gender", "third")} sub="তৃতীয় লিঙ্গ / হিজড়া">Third gender</Option>
                  </div>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <YesNo label="Do you have a disability?" bn="আপনার কি কোনো প্রতিবন্ধিতা আছে?" value={p.disability} onChange={(v) => set("disability", v)} />
                <YesNo label="Are you currently a student?" bn="আপনি কি বর্তমানে শিক্ষার্থী?" value={p.student} onChange={(v) => set("student", v)} />
                {p.gender === "female" && <YesNo label="Are you pregnant?" bn="আপনি কি গর্ভবতী?" value={p.pregnant} onChange={(v) => set("pregnant", v)} />}
                <div>
                  <p className="label">Marital status / বৈবাহিক অবস্থা</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Option active={p.maritalStatus === "single"} onClick={() => set("maritalStatus", "single")} sub="অবিবাহিত">Single</Option>
                    <Option active={p.maritalStatus === "married"} onClick={() => set("maritalStatus", "married")} sub="বিবাহিত">Married</Option>
                    <Option active={p.maritalStatus === "widowed"} onClick={() => set("maritalStatus", "widowed")} sub="বিধবা/বিপত্নীক">Widowed</Option>
                    <Option active={p.maritalStatus === "deserted"} onClick={() => set("maritalStatus", "deserted")} sub="স্বামী নিগৃহীতা">Deserted</Option>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <label htmlFor="income" className="label">
                    Yearly household income / বার্ষিক পারিবারিক আয়: <span className="text-brand-700">৳{p.annualIncome.toLocaleString()}</span>
                  </label>
                  <input id="income" type="range" min={0} max={300000} step={2000} value={p.annualIncome} onChange={(e) => set("annualIncome", Number(e.target.value))} className="w-full accent-brand-600" />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[8000, 36000, 45000, 60000, 96000, 150000].map((v) => (
                      <button key={v} type="button" onClick={() => set("annualIncome", v)} className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${p.annualIncome === v ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-slate-600 ring-slate-200"}`}>
                        ৳{v.toLocaleString()}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">≈ ৳{Math.round(p.annualIncome / 12).toLocaleString()} per month</p>
                </div>
                <div>
                  <p className="label">Where do you live? / আপনি কোথায় থাকেন?</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Option active={p.area === "rural"} onClick={() => set("area", "rural")} sub="গ্রাম">Rural / Village</Option>
                    <Option active={p.area === "urban"} onClick={() => set("area", "urban")} sub="শহর">Urban / City</Option>
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <div>
                <p className="label">Do you belong to any of these communities? / আপনি কি এই জনগোষ্ঠীর অন্তর্ভুক্ত?</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Option active={p.community === "none"} onClick={() => set("community", "none")} sub="কোনোটিই নয়">None of these</Option>
                  <Option active={p.community === "hijra"} onClick={() => set("community", "hijra")} sub="হিজড়া জনগোষ্ঠী">Hijra community</Option>
                  <Option active={p.community === "bede"} onClick={() => set("community", "bede")} sub="বেদে জনগোষ্ঠী">Bede community</Option>
                  <Option active={p.community === "dalit"} onClick={() => set("community", "dalit")} sub="দলিত / হরিজন">Dalit / Harijan</Option>
                  <Option active={p.community === "tea"} onClick={() => set("community", "tea")} sub="চা শ্রমিক পরিবার">Tea-garden worker family</Option>
                  <Option active={p.community === "ethnic"} onClick={() => set("community", "ethnic")} sub="ক্ষুদ্র নৃগোষ্ঠী">Ethnic minority</Option>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
            <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="btn-ghost">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            {step < steps.length - 1 ? (
              <button onClick={() => setStep((s) => s + 1)} className="btn-primary">
                Next <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button onClick={() => { setDone(true); window.scrollTo({ top: 0 }); }} className="btn-primary">
                <Sparkles className="h-4 w-4" /> Show my {eligible.length} benefits
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
