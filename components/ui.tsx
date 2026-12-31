import { ReactNode } from "react";

export function PageHeader({ eyebrow, title, bn, desc, children }: { eyebrow: string; title: ReactNode; bn?: string; desc?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-brand-300/30 blur-3xl" />
      <div className="container-x relative pb-10 pt-12 sm:pt-16">
        <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">{eyebrow}</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">{title}</h1>
        {bn && <p className="mt-2 font-bangla text-lg text-slate-500">{bn}</p>}
        {desc && <p className="mt-4 max-w-2xl text-slate-600">{desc}</p>}
        {children}
      </div>
    </section>
  );
}

const statusStyle: Record<string, string> = {
  Submitted: "bg-slate-100 text-slate-700 ring-slate-200",
  "Under Review": "bg-amber-50 text-amber-700 ring-amber-200",
  Referred: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`chip ring-1 ${statusStyle[status] ?? statusStyle.Submitted}`}>{status}</span>;
}

export const categoryStyle: Record<string, string> = {
  Elderly: "from-amber-400 to-orange-500",
  Disability: "from-sky-400 to-indigo-500",
  Women: "from-pink-400 to-rose-500",
  "Children & Education": "from-violet-400 to-purple-500",
  "Marginalised Communities": "from-teal-400 to-emerald-500",
  "Food & Livelihood": "from-lime-400 to-green-500",
  "Legal Aid": "from-slate-500 to-slate-800",
};
