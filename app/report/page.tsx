"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, EyeOff, Send, CheckCircle2, Copy, Loader2, Sparkles, ImagePlus, X } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { createReport, uploadEvidence, type Report } from "@/lib/store";

const categories = [
  { v: "Denied allowance / bribe demanded", bn: "ভাতা বঞ্চনা / ঘুষ দাবি" },
  { v: "Disability access denied", bn: "প্রতিবন্ধী প্রবেশাধিকার বঞ্চনা" },
  { v: "Gender / gender identity discrimination", bn: "লিঙ্গভিত্তিক বৈষম্য" },
  { v: "Caste / ethnicity discrimination", bn: "জাত / জাতিগত বৈষম্য" },
  { v: "Religious discrimination", bn: "ধর্মীয় বৈষম্য" },
  { v: "Workplace / wage discrimination", bn: "কর্মক্ষেত্রে বৈষম্য" },
  { v: "Denied healthcare or education", bn: "স্বাস্থ্য / শিক্ষা সেবা বঞ্চনা" },
  { v: "Other", bn: "অন্যান্য" },
];

const quickPrompts = [
  {
    label: "Bribe asked for allowance list",
    cat: "Denied allowance / bribe demanded",
    text: "A local middleman asked for money to put an eligible elderly family member on the allowance list.",
  },
  {
    label: "No wheelchair ramp at office",
    cat: "Disability access denied",
    text: "Wheelchair user could not access the second-floor public service counter due to no ramp or ground-floor desk.",
  },
  {
    label: "Unequal daily wage for women",
    cat: "Workplace / wage discrimination",
    text: "Female workers were paid lower daily wages than male workers for identical hours and workload.",
  },
];

const districtList = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barishal", "Rangpur", "Mymensingh", "Moulvibazar", "Cox's Bazar", "Other"];

export default function ReportPage() {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [district, setDistrict] = useState("");
  const [location, setLocation] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState<string | undefined>(undefined);
  const [evidenceName, setEvidenceName] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Report | null>(null);
  const [copied, setCopied] = useState(false);

  const valid = category && description.trim().length >= 20 && district && !uploading;

  async function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const uploaded = await uploadEvidence(file);
      setEvidenceUrl(uploaded.url);
      setEvidenceName(uploaded.fileName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setLoading(true);
    setError("");
    try {
      const r = await createReport({
        category,
        description,
        district,
        location,
        anonymous,
        name: anonymous ? undefined : name,
        phone: anonymous ? undefined : phone,
        evidenceUrl,
        evidenceName,
      });
      setResult(r);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit report.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div className="container-x py-16">
        <div className="card mx-auto max-w-xl p-8 text-center sm:p-12">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 className="h-9 w-9" /></span>
          <h1 className="mt-6 text-2xl font-extrabold text-slate-900">Report saved to database</h1>
          <p className="font-bangla text-slate-500">আপনার অভিযোগ নিরাপদে ডাটাবেজে সংরক্ষিত হয়েছে</p>
          <p className="mt-4 text-slate-600">Save this private tracking ID to check volunteer verification and legal aid referral updates.</p>
          <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 p-5">
            <span className="font-mono text-3xl font-extrabold tracking-widest text-brand-700">{result.id}</span>
            <button
              onClick={() => { navigator.clipboard?.writeText(result.id); setCopied(true); }}
              className="rounded-xl p-2 text-brand-700 hover:bg-brand-100"
              aria-label="Copy tracking ID"
            >
              {copied ? <CheckCircle2 className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
            </button>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={`/track?id=${result.id}`} className="btn-primary">Track report timeline</Link>
            <Link href="/help" className="btn-ghost">Get free legal help</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Report discrimination · অভিযোগ জানান"
        title="Speak up — safely & anonymously."
        bn="পরিচয় গোপন রেখে বৈষম্য বা ঘুষ দাবির অভিযোগ করুন"
        desc="Faced discrimination, bribery or denial of a service you're entitled to? Report it in under 2 minutes. Verified volunteers review every case and refer actionable incidents to NLASO legal aid."
      />
      <section className="container-x grid gap-8 lg:grid-cols-3">
        <form onSubmit={submit} className="card space-y-6 p-6 sm:p-8 lg:col-span-2">
          {/* Quick-fill common scenarios for low-friction UX */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-brand-600" /> Quick-fill common example (you can edit the details)
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {quickPrompts.map((qp) => (
                <button
                  key={qp.label}
                  type="button"
                  onClick={() => {
                    setCategory(qp.cat);
                    setDescription(qp.text);
                  }}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                >
                  + {qp.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="label">What happened? / কী ঘটেছে? *</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {categories.map((c) => (
                <button
                  type="button"
                  key={c.v}
                  onClick={() => setCategory(c.v)}
                  aria-pressed={category === c.v}
                  className={`rounded-2xl border-2 p-3 text-left transition ${category === c.v ? "border-rose-400 bg-rose-50" : "border-slate-200 hover:border-slate-300"}`}
                >
                  <span className="block text-sm font-semibold text-slate-800">{c.v}</span>
                  <span className="font-bangla text-xs text-slate-500">{c.bn}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="desc" className="label">Describe the incident / বিস্তারিত লিখুন *</label>
            <textarea id="desc" rows={5} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} className="input resize-none" placeholder="When and where did it happen? What service was denied or demanded? (min. 20 characters)" />
            <p className={`mt-1 text-right text-xs ${description.trim().length >= 20 ? "text-emerald-600" : "text-slate-400"}`}>
              {description.length} characters {description.trim().length < 20 && "(at least 20 required)"}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="district" className="label">District / জেলা *</label>
              <select id="district" value={district} onChange={(e) => setDistrict(e.target.value)} className="input">
                <option value="">Select district</option>
                {districtList.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="loc" className="label">Upazila / area</label>
              <input id="loc" value={location} onChange={(e) => setLocation(e.target.value)} className="input" placeholder="e.g. Savar, Ashulia" />
            </div>
          </div>

          {/* Evidence Photo Upload (Cloudinary / Backend Upload) */}
          <div>
            <p className="label">Supporting photo evidence (optional) / প্রমাণের ছবি</p>
            {!evidenceUrl ? (
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-4 transition hover:border-brand-300 hover:bg-brand-50/40">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-brand-600 shadow-sm">
                    {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {uploading ? "Uploading photo…" : "Attach photo of notice, rejected form, or barrier"}
                    </p>
                    <p className="text-xs text-slate-500">JPG, PNG or WEBP · Uploaded securely via backend</p>
                  </div>
                </div>
                <input type="file" accept="image/*" onChange={onSelectFile} disabled={uploading} className="sr-only" />
              </label>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50/50 p-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={evidenceUrl} alt="Evidence preview" className="h-14 w-14 rounded-xl object-cover ring-1 ring-brand-200" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{evidenceName || "Evidence image attached"}</p>
                    <p className="text-xs text-emerald-700">✓ Ready to include with report</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setEvidenceUrl(undefined); setEvidenceName(undefined); }}
                  className="rounded-xl p-2 text-slate-400 hover:bg-white hover:text-rose-600"
                  aria-label="Remove attached photo"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-slate-900 p-4 text-white">
            <div className="flex items-center gap-3">
              <EyeOff className="h-5 w-5 text-brand-300" />
              <div>
                <p className="font-semibold">Report anonymously (Recommended)</p>
                <p className="text-xs text-slate-400">Your name and phone number are omitted — track via private code.</p>
              </div>
            </div>
            <button type="button" role="switch" aria-checked={anonymous} onClick={() => setAnonymous(!anonymous)} className={`relative h-7 w-12 rounded-full transition ${anonymous ? "bg-brand-500" : "bg-slate-600"}`}>
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${anonymous ? "left-6" : "left-1"}`} />
            </button>
          </div>

          {!anonymous && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">Your name</label>
                <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="input" />
              </div>
              <div>
                <label htmlFor="phone" className="label">Phone (for legal aid follow-up)</label>
                <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" placeholder="01XXXXXXXXX" />
              </div>
            </div>
          )}

          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700" role="alert">{error}</p>}

          <button type="submit" disabled={!valid || loading} className="btn-primary w-full py-4 text-base">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />} Submit report securely
          </button>
        </form>

        <aside className="space-y-5">
          <div className="card overflow-hidden">
            <div className="relative h-44 w-full">
              <Image
                src="/images/story-disability.jpg"
                alt="Accessible rights and equal dignity for every citizen"
                width={500}
                height={320}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6">
              <ShieldCheck className="h-7 w-7 text-brand-600" />
              <h3 className="mt-2 font-bold text-slate-900">How your report creates change</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>• Anonymous by default — zero retaliation risk</li>
                <li>• Triaged by verified NGO &amp; legal volunteers</li>
                <li>• Escalated to District Legal Aid (NLASO)</li>
                <li>• Transparent status timeline via tracking ID</li>
              </ul>
            </div>
          </div>

          <div className="card border-rose-200 bg-rose-50 p-6">
            <h3 className="font-bold text-rose-800">In immediate danger?</h3>
            <p className="mt-1 text-sm text-rose-700">Don&apos;t wait — call 24/7 emergency responders right away.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href="tel:999" className="btn bg-rose-600 text-white hover:bg-rose-700">Call 999</a>
              <a href="tel:109" className="btn bg-white text-rose-700 ring-1 ring-rose-200">Helpline 109</a>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
