import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone, ShieldCheck, AlertTriangle, CheckCircle2, Megaphone } from "lucide-react";
import { PageHeader } from "@/components/ui";
import RightsFaq from "@/components/RightsFaq";
import AudioHelper from "@/components/AudioHelper";

const playbook = [
  {
    step: "01",
    title: "Ask for the written requirement",
    bn: "লিখিত নিয়ম বা রশিদ চান",
    desc: "Politely ask which official form or rule applies. Every government social-protection application has zero application fee.",
  },
  {
    step: "02",
    title: "Note date, office & designation",
    bn: "তারিখ, কার্যালয় ও পদবি লিখে রাখুন",
    desc: "Write down when and where the denial or bribe demand occurred. Do not argue or put yourself in danger.",
  },
  {
    step: "03",
    title: "Call 333 or Legal Aid 16430",
    bn: "৩৩৩ বা ১৬৪৩০ নম্বরে কল করুন",
    desc: "Dial 333 for Upazila administration grievance redress or 16430 (toll-free) for a free government lawyer under NLASO.",
  },
  {
    step: "04",
    title: "File an anonymous report here",
    bn: "গোপনে অভিযোগ জমা দিন",
    desc: "Submit an anonymous report on Amar Odhikar so verified volunteers can escalate systemic exclusion in your district.",
  },
];

export default function RightsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Know Your Rights · আপনার অধিকার"
        title="Dignity, equality & social protection for every citizen."
        bn="প্রতিটি নাগরিকের মর্যাদা, সমতা ও সামাজিক সুরক্ষার অধিকার"
        desc="Plain-language guide to your constitutional protections, anti-discrimination laws, and what to do if anyone denies your rightful service or asks for a bribe."
      >
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <AudioHelper
            label="Listen to rights summary"
            text="Every citizen of Bangladesh is equal before the law under Articles 27 and 28 of the Constitution. Government allowances for elderly citizens, widows, persons with disabilities, and marginalized communities are 100 percent free to apply for. If anyone asks for a bribe or denies you service because of gender, disability, caste, ethnicity or poverty, call 16430 for free legal aid or submit an anonymous report on Amar Odhikar."
          />
          <Link href="/check" className="btn-primary !py-2.5">
            Check my benefits <ArrowRight className="h-4 w-4" />
          </Link>
          <a href="tel:16430" className="btn-ghost !py-2.5">
            <Phone className="h-4 w-4 text-brand-600" /> Legal Aid 16430
          </a>
        </div>
      </PageHeader>

      {/* VISUAL BANNER + DOs & DONTs */}
      <section className="container-x mb-10">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="relative h-64 overflow-hidden rounded-3xl border border-slate-200 shadow-soft">
            <Image
              src="/images/hero-community.jpg"
              alt="Volunteer helping an elderly rural citizen check her entitlements"
              width={720}
              height={460}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <p className="text-xs font-semibold text-brand-300">Social Security · Art. 15(d)</p>
              <p className="text-base font-bold">Public assistance in old age, widowhood &amp; need is a constitutional duty</p>
            </div>
          </div>
          <div className="relative h-64 overflow-hidden rounded-3xl border border-slate-200 shadow-soft">
            <Image
              src="/images/story-disability.jpg"
              alt="University student in a wheelchair on an accessible campus walkway"
              width={720}
              height={460}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <p className="text-xs font-semibold text-sky-300">Equal Access · Disability Rights Act 2013</p>
              <p className="text-base font-bold">Equal access to education, public offices &amp; Suborno Nagorik benefits</p>
            </div>
          </div>
        </div>
      </section>

      {/* DOs & DONTs BANNER */}
      <section className="container-x mb-20 grid gap-6 md:grid-cols-2">
        <div className="card border-emerald-200 bg-emerald-50/50 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-600 text-white">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Your Guaranteed Rights</h2>
              <p className="font-bangla text-xs text-emerald-800">আপনার নিশ্চিত অধিকারসমূহ</p>
            </div>
          </div>
          <ul className="mt-5 space-y-3 text-sm text-slate-700">
            <li className="flex gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> 100% free application for all DSS &amp; MoWCA allowances</li>
            <li className="flex gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Direct G2P payment to your own mobile wallet (bKash / Nagad)</li>
            <li className="flex gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Priority &amp; accessible service for elderly &amp; persons with disabilities</li>
            <li className="flex gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Free lawyer &amp; mediation at every District Judge Court (NLASO)</li>
          </ul>
        </div>

        <div className="card border-rose-200 bg-rose-50/50 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-rose-600 text-white">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Red Flags — Never Accept These</h2>
              <p className="font-bangla text-xs text-rose-800">সতর্কতা — এগুলো কখনোই মেনে নেবেন না</p>
            </div>
          </div>
          <ul className="mt-5 space-y-3 text-sm text-slate-700">
            <li className="flex gap-2.5"><span className="font-bold text-rose-600">✕</span> Brokers asking for ৳2,000–৳5,000 to &ldquo;put your name on the card list&rdquo;</li>
            <li className="flex gap-2.5"><span className="font-bold text-rose-600">✕</span> Anyone registering someone else&apos;s mobile number on your allowance form</li>
            <li className="flex gap-2.5"><span className="font-bold text-rose-600">✕</span> Turning you away because of caste, ethnicity, gender identity or disability</li>
            <li className="flex gap-2.5"><span className="font-bold text-rose-600">✕</span> Asking you to share your bKash/Nagad PIN or OTP code</li>
          </ul>
        </div>
      </section>

      {/* 4-STEP ACTION PLAYBOOK */}
      <section className="container-x mb-24">
        <div className="rounded-[2rem] bg-slate-950 p-8 text-white sm:p-12">
          <span className="chip bg-white/10 text-brand-300">Action Playbook · করণীয়</span>
          <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">What to do if your right is denied</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {playbook.map((p) => (
              <div key={p.step} className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <span className="text-3xl font-black text-brand-400">{p.step}</span>
                <h3 className="mt-3 text-base font-bold text-white">{p.title}</h3>
                <p className="font-bangla text-xs text-slate-400">{p.bn}</p>
                <p className="mt-3 text-sm text-slate-300">{p.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/report" className="btn-primary">
              <Megaphone className="h-4 w-4" /> Report an incident anonymously
            </Link>
            <Link href="/help" className="btn border border-white/15 text-white hover:bg-white/10">
              Find nearest legal aid office
            </Link>
          </div>
        </div>
      </section>

      <RightsFaq />
    </>
  );
}
