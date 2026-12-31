"use client";
import { useState } from "react";
import { ChevronDown, Scale, ShieldAlert, BookOpen, FileCheck2 } from "lucide-react";

const laws = [
  {
    icon: Scale,
    tag: "Constitution · Art. 27 & 28",
    title: "Equality Before Law & Non-Discrimination",
    bn: "আইনের দৃষ্টিতে সমতা ও বৈষম্যহীনতা",
    desc: "Every citizen is equal before the law. The State shall not discriminate against any citizen on grounds only of religion, race, caste, sex or place of birth, nor deny access to any public place.",
    color: "from-brand-500 to-teal-500",
  },
  {
    icon: BookOpen,
    tag: "Constitution · Art. 15(d)",
    title: "Right to Social Security",
    bn: "সামাজিক নিরাপত্তার অধিকার",
    desc: "Guarantees the right to public assistance in cases of undeserved want arising from unemployment, illness, disability, widowhood, orphanhood or old age.",
    color: "from-indigo-500 to-violet-500",
  },
  {
    icon: ShieldAlert,
    tag: "Disability Rights Act · 2013",
    title: "Persons with Disabilities Rights & Protection",
    bn: "প্রতিবন্ধী ব্যক্তির অধিকার ও সুরক্ষা আইন ২০১৩",
    desc: "Protects equal access to education, public buildings, transport, Suborno Nagorik ID cards, stipends and monthly allowances — discrimination is punishable under law.",
    color: "from-sky-500 to-blue-600",
  },
  {
    icon: FileCheck2,
    tag: "Legal Aid Act · 2000",
    title: "Free Government Legal Representation",
    bn: "আইনগত সহায়তা প্রদান আইন ২০০০",
    desc: "Low-income citizens, women, elderly people, persons with disabilities and marginalised communities are entitled to a government-funded lawyer and free mediation via NLASO (16430).",
    color: "from-amber-500 to-orange-500",
  },
];

const faqs = [
  {
    q: "Do I have to pay any fee or middleman to get a government allowance?",
    bn: "সরকারি ভাতা পেতে কি কোনো ফি বা দালালকে টাকা দিতে হয়?",
    a: "No — never. Application and verification for Old Age, Widow, Disability, Mother & Child, and all DSS/MoWCA allowances are 100% free. Payments go directly to your own mobile banking (bKash/Nagad) account via G2P. If anyone demands a bribe, report it anonymously on Amar Odhikar or call 333 / 106.",
  },
  {
    q: "Can I check eligibility for my parents or a neighbour who cannot read?",
    bn: "যিনি পড়তে পারেন না, আমি কি তাঁর হয়ে যোগ্যতা যাচাই করতে পারি?",
    a: "Yes! Amar Odhikar requires zero sign-up or NID to check eligibility. Family members, Union Digital Centre (UDC) operators, and community volunteers can check benefits in 60 seconds and print or read aloud the document checklist.",
  },
  {
    q: "Is my identity really hidden when I report discrimination or bribery?",
    bn: "বৈষম্য বা ঘুষের অভিযোগ করলে আমার পরিচয় কি সত্যিই গোপন থাকবে?",
    a: "Yes. Anonymous mode is enabled by default — we do not ask for your name, phone number or NID. You receive a private 6-character tracking code (e.g. AO-7K2P9Q) so you can check updates without revealing who you are.",
  },
  {
    q: "What happens after I submit a discrimination report?",
    bn: "অভিযোগ জমা দেওয়ার পর কী হয়?",
    a: "A verified NGO/legal volunteer reviews the incident, documents the pattern by district, and refers actionable cases to the District Legal Aid Office (NLASO), Social Services Office, or National Human Rights Commission.",
  },
  {
    q: "What if my income is low, I am denied service, and I cannot afford a lawyer?",
    bn: "আমার আয় কম এবং আইনজীবী নিয়োগের সামর্থ্য না থাকলে কী করব?",
    a: "Call the toll-free Government Legal Aid Helpline 16430 or visit the District Legal Aid Office inside your District Judge Court building. A panel lawyer and mediation support are provided completely free of cost.",
  },
];

export default function RightsFaq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-24">
      {/* CONSTITUTIONAL & LEGAL PILLARS */}
      <section className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200">
            Constitutional &amp; Legal Protection
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Your entitlements are backed by law — not charity.
          </h2>
          <p className="mt-2 font-bangla text-slate-500">
            এগুলো অনুগ্রহ নয় — সংবিধান ও আইনে স্বীকৃত আপনার নাগরিক অধিকার
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {laws.map((l) => (
            <div key={l.title} className="card group flex flex-col p-6 transition hover:-translate-y-1 hover:shadow-glow">
              <div className="flex items-center justify-between gap-2">
                <span className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${l.color} text-white shadow-md`}>
                  <l.icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  {l.tag}
                </span>
              </div>
              <h3 className="mt-5 text-base font-bold text-slate-900">{l.title}</h3>
              <p className="mt-0.5 font-bangla text-xs text-brand-700">{l.bn}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{l.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE FAQ */}
      <section className="container-x">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">
              Common Questions · সচরাচর জিজ্ঞাসা
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Clear answers before you visit an office.
            </h2>
            <p className="mt-3 text-slate-600">
              Most citizens get turned away simply because they were not told which document to bring or that applications are completely free.
            </p>
            <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50/80 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Zero-Bribe Pledge · ঘুষকে না বলুন
              </p>
              <p className="mt-1.5 text-sm text-amber-900">
                Every government social-safety-net application is <strong>100% free</strong>. Never pay a broker to put your name on an allowance list.
              </p>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {faqs.map((f, idx) => {
              const isOpen = open === idx;
              return (
                <div key={f.q} className={`card overflow-hidden transition ${isOpen ? "ring-2 ring-brand-400/60" : ""}`}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-4 p-5 text-left"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{f.q}</p>
                      <p className="mt-0.5 font-bangla text-sm text-slate-500">{f.bn}</p>
                    </div>
                    <ChevronDown
                      className={`mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-brand-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-sm leading-relaxed text-slate-700">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
