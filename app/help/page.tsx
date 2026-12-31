"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Phone, MapPin, Clock, Search, Scale, Building2, HeartHandshake, Accessibility, Users, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { helpCenters as initialCenters, hotlines, districts as initialDistricts, type HelpCenter } from "@/lib/helpcenters";

const typeIcon = { "Legal Aid": Scale, "Social Services": Building2, "Women & Children": HeartHandshake, Disability: Accessibility, NGO: Users };
const typeColor: Record<string, string> = {
  "Legal Aid": "bg-slate-900 text-white",
  "Social Services": "bg-brand-100 text-brand-700",
  "Women & Children": "bg-pink-100 text-pink-700",
  Disability: "bg-sky-100 text-sky-700",
  NGO: "bg-amber-100 text-amber-700",
};

export default function HelpPage() {
  const [centers, setCenters] = useState<HelpCenter[]>(initialCenters);
  const [district, setDistrict] = useState("All");
  const [type, setType] = useState("All");
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/helpcenters", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.helpCenters) && d.helpCenters.length > 0) {
          setCenters(d.helpCenters);
        }
      })
      .catch(() => {});
  }, []);

  const districts = Array.from(new Set([...initialDistricts, ...centers.map((h) => h.district)])).sort();

  const list = centers.filter(
    (h) => (district === "All" || h.district === district) && (type === "All" || h.type === type) && (h.name + h.address).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <>
      <PageHeader
        eyebrow="Get help · জরুরি ও আইনি সহায়তা"
        title="Free help, near you."
        bn="আপনার জেলায় বিনামূল্যে সরকারি আইনি সহায়তা ও সেবা কেন্দ্র"
        desc="District Legal Aid Offices (NLASO), Upazila Social Services desks, One-Stop Crisis Centres and trusted NGOs ready to stand beside you."
      />

      <section className="container-x">
        {/* Visual Spotlight Card */}
        <div className="card mb-8 overflow-hidden">
          <div className="grid items-center md:grid-cols-12">
            <div className="relative h-56 w-full md:col-span-5 md:h-full">
              <Image
                src="/images/legal-aid-desk.jpg"
                alt="Legal aid counselor helping a citizen review documents at a District Legal Aid desk"
                width={640}
                height={420}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 md:col-span-7">
              <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">
                <CheckCircle2 className="h-3.5 w-3.5" /> Toll-Free National Legal Aid · 16430
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                Cannot afford a lawyer? The government provides one free.
              </h2>
              <p className="mt-1 font-bangla text-sm text-slate-500">
                অসচ্ছল নাগরিক, নারী, প্রবীণ, প্রতিবন্ধী ও প্রান্তিক জনগোষ্ঠীর জন্য জেলা জজ কোর্টে বিনামূল্যে আইনজীবী ও আপস-মীমাংসা সেবা রয়েছে।
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href="tel:16430" className="btn-primary !py-2.5">
                  <Phone className="h-4 w-4" /> Call 16430 Now
                </a>
                <a href="tel:333" className="btn-ghost !py-2.5">
                  <Phone className="h-4 w-4 text-brand-600" /> Call 333 (Govt Info)
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 24/7 Emergency Hotlines */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {hotlines.map((h) => (
            <a key={h.number} href={`tel:${h.number}`} className="card group flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-glow">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-teal-500 text-white"><Phone className="h-5 w-5" /></span>
              <div>
                <p className="text-xl font-extrabold text-slate-900">{h.number}</p>
                <p className="text-xs text-slate-500">{h.label}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="card mt-8 flex flex-col gap-3 p-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search centres by name or area…" className="input pl-11" aria-label="Search centres" />
          </div>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="input md:w-48" aria-label="District">
            <option value="All">All Districts</option>
            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} className="input md:w-56" aria-label="Type">
            <option value="All">All Centre Types</option>
            {Object.keys(typeIcon).map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((h) => {
            const Icon = typeIcon[h.type];
            return (
              <div key={h.id} className="card flex flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className={`chip ${typeColor[h.type]}`}><Icon className="h-3.5 w-3.5" /> {h.type}</span>
                  <span className="text-xs font-semibold text-slate-400">{h.district}</span>
                </div>
                <h3 className="mt-4 font-bold text-slate-900">{h.name}</h3>
                <p className="mt-3 flex items-start gap-2 text-sm text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /> {h.address}</p>
                <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-600"><Clock className="h-4 w-4 text-slate-400" /> {h.hours}</p>
                <p className="mt-1.5 flex items-center gap-2 font-mono text-xs text-slate-500"><Phone className="h-3.5 w-3.5 text-slate-400" /> {h.phone}</p>
                <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                  <a href={`tel:${h.phone.replace(/\s|-/g, "")}`} className="btn-dark !py-2.5"><Phone className="h-4 w-4" /> Call</a>
                  <a href={`https://www.google.com/maps/search/${encodeURIComponent(h.name + " " + h.district)}`} target="_blank" rel="noreferrer" className="btn-ghost !py-2.5"><MapPin className="h-4 w-4" /> Map</a>
                </div>
              </div>
            );
          })}
        </div>
        {list.length === 0 && <p className="card mt-6 p-10 text-center text-slate-500">No centres found. Call 16430 for free legal advice anywhere in Bangladesh.</p>}
      </section>
    </>
  );
}
