import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  SearchCheck,
  Megaphone,
  MapPin,
  Accessibility,
  Languages,
  HandHeart,
  Users,
  Sparkles,
  CheckCircle2,
  BadgeCheck,
  Phone,
  Scale,
  Quote,
  Building2,
  BookOpen,
} from "lucide-react";
import { schemes } from "@/lib/schemes";
import { categoryStyle } from "@/components/ui";
import AnimatedCounter from "@/components/AnimatedCounter";
import RightsFaq from "@/components/RightsFaq";
import AudioHelper from "@/components/AudioHelper";

const features = [
  {
    icon: SearchCheck,
    tag: "60-second wizard",
    title: "Benefit Eligibility Checker",
    bn: "সরকারি ভাতার যোগ্যতা যাচাই",
    desc: "Answer 4 simple steps — or pick a 1-click citizen profile — to see every allowance, stipend and food programme you qualify for.",
    href: "/check",
    cta: "Check eligibility",
    color: "from-brand-500 to-teal-500",
  },
  {
    icon: Megaphone,
    tag: "100% anonymous option",
    title: "Report Discrimination & Bribery",
    bn: "বৈষম্য ও ঘুষের গোপন অভিযোগ",
    desc: "Safely report bribe demands for allowance cards, inaccessible public buildings, wage gaps, or caste and gender discrimination.",
    href: "/report",
    cta: "File a report",
    color: "from-rose-500 to-pink-500",
  },
  {
    icon: MapPin,
    tag: "64 districts · Toll-free 16430",
    title: "Find Free Legal Aid & Crisis Help",
    bn: "বিনামূল্যে আইনি ও জরুরি সহায়তা",
    desc: "Locate District Legal Aid Offices, Social Services desks, One-Stop Crisis Centres and trusted NGOs with 1-tap calling.",
    href: "/help",
    cta: "Find help centres",
    color: "from-indigo-500 to-violet-500",
  },
  {
    icon: BadgeCheck,
    tag: "Transparent timeline",
    title: "Track Your Case Privately",
    bn: "অভিযোগের অগ্রগতি ট্র্যাক করুন",
    desc: "Use your private tracking code (e.g. AO-7K2P9Q) to see volunteer verification, legal aid referral, and resolution updates.",
    href: "/track",
    cta: "Track a report",
    color: "from-amber-500 to-orange-500",
  },
];

const groups = [
  { label: "Elderly citizens (62+/65+)", bn: "বয়স্ক নাগরিক", icon: "👵" },
  { label: "Persons with disabilities", bn: "প্রতিবন্ধী ব্যক্তি", icon: "♿" },
  { label: "Widowed & deserted women", bn: "বিধবা ও স্বামী নিগৃহীতা", icon: "👩" },
  { label: "Hijra / third-gender", bn: "হিজড়া জনগোষ্ঠী", icon: "🏳️‍⚧️" },
  { label: "Dalit & Bede communities", bn: "দলিত ও বেদে জনগোষ্ঠী", icon: "🤝" },
  { label: "Tea-garden workers", bn: "চা শ্রমিক পরিবার", icon: "🍃" },
  { label: "Ethnic minorities", bn: "ক্ষুদ্র নৃগোষ্ঠী", icon: "🌏" },
  { label: "Rural ultra-poor families", bn: "গ্রামীণ হতদরিদ্র পরিবার", icon: "🌾" },
];

const stories = [
  {
    image: "/images/hero-community.jpg",
    alt: "Community volunteer helping an elderly rural woman check her allowance on a tablet",
    badge: "Elderly & Widow Inclusion",
    location: "Savar, Dhaka",
    name: "Rahima Begum, 64",
    bnQuote: "“আগে জানতামই না বিধবা ভাতায় কোনো টাকা লাগে না। স্বেচ্ছাসেবকের সাহায্যে বিনা খরচে আবেদন করেছি।”",
    quote: "I had no idea applying for the allowance was completely free. A local volunteer checked my eligibility in one minute and helped me apply without paying a middleman.",
    outcome: "Matched: Widow Allowance + Free Legal Aid (৳8,400/yr)",
  },
  {
    image: "/images/story-disability.jpg",
    alt: "Young Bangladeshi university student in a wheelchair smiling on campus",
    badge: "Disability & Higher Education",
    location: "Rajshahi Sadar",
    name: "Arifuzzaman, 20",
    bnQuote: "“সুবর্ণ নাগরিক কার্ডের মাধ্যমে প্রতিবন্ধী ভাতা ও শিক্ষা উপবৃত্তি—দুটোই যে পাওয়া যায় তা আমার অধিকার থেকে জেনেছি।”",
    quote: "Through Amar Odhikar I learned I could combine my Suborno Nagorik disability allowance with the higher-education disability stipend to fund my university books.",
    outcome: "Matched: Disability Allowance + Education Stipend (৳22,200/yr)",
  },
  {
    image: "/images/story-teaworker.jpg",
    alt: "Bangladeshi female tea-garden workers smiling in green tea hills in Sylhet",
    badge: "Marginalised Livelihoods",
    location: "Sreemangal, Moulvibazar",
    name: "Malati & Tea Workers' Circle",
    bnQuote: "“চা বাগানের নারী শ্রমিকদের জন্য মাতৃত্বকালীন ভাতা ও জীবনমান কর্মসূচির কাগজপত্র এখন আমাদের হাতের মুঠোয়।”",
    quote: "Our women's circle used the checklist to prepare NIDs and garden certificates together, helping 14 mothers enrol in livelihood and maternity support.",
    outcome: "Matched: Tea Worker Support + Mother & Child Benefit",
  },
];


export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative -mt-16 overflow-hidden pt-16">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
        <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand-300/40 blur-3xl" />
        <div className="absolute -right-32 top-40 h-96 w-96 rounded-full bg-indigo-300/40 blur-3xl" />

        <div className="container-x relative grid items-center gap-12 pb-20 pt-12 lg:grid-cols-12 lg:pt-20">
          <div className="animate-fade-up lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip bg-white/90 text-slate-800 ring-1 ring-slate-200 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                Domain B · UN SDG 10.2 — Reduced Inequalities
              </span>
              <AudioHelper
                label="Listen"
                text="Welcome to Amar Odhikar. Know your rights and claim what is yours. Check your government allowance eligibility in 60 seconds, report discrimination anonymously, or call 16430 for free legal aid."
              />
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.06] tracking-tight text-slate-900 sm:text-6xl">
              Know your rights.
              <br />
              <span className="text-gradient">Claim what&apos;s yours.</span>
            </h1>
            <p className="mt-3 font-bangla text-xl font-medium text-slate-600">
              আপনার অধিকার জানুন, বিনা খরচে আপনার প্রাপ্য বুঝে নিন।
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Millions of eligible citizens across Bangladesh miss out on social-protection allowances, disability stipends and legal protection. <strong>Amar Odhikar</strong> helps you discover entitlements in 60 seconds, report bribery or exclusion anonymously, and connect with free government legal aid.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/check" className="btn-primary px-6 py-3.5 text-base">
                Check my eligibility <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/report" className="btn-ghost px-6 py-3.5 text-base">
                <Megaphone className="h-5 w-5 text-rose-600" /> Report discrimination
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-slate-200/80 pt-6 sm:max-w-lg">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Zero Cost</p>
                <p className="mt-0.5 text-sm font-bold text-slate-800">100% Free &amp; No NID</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Inclusive UX</p>
                <p className="mt-0.5 text-sm font-bold text-slate-800">বাংলা + Audio + A11y</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Safe Voice</p>
                <p className="mt-0.5 text-sm font-bold text-slate-800">Anonymous ID</p>
              </div>
            </div>
          </div>

          {/* Hero Visual Photo + Floating Civic UI Cards */}
          <div className="relative mx-auto w-full max-w-xl animate-fade-up [animation-delay:150ms] lg:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] border-4 border-white shadow-2xl">
              <Image
                src="/images/hero-community.jpg"
                alt="Young Bangladeshi community volunteer helping an elderly woman check her social protection eligibility on a tablet"
                width={960}
                height={600}
                priority
                className="h-[360px] w-full object-cover sm:h-[430px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

              {/* Bottom overlay summary inside photo */}
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/20 bg-slate-950/65 p-4 text-white backdrop-blur-md sm:inset-x-6 sm:bottom-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300">
                      <Sparkles className="h-3.5 w-3.5" /> Sample eligibility match
                    </span>
                    <p className="mt-0.5 text-base font-bold">Example: widow, 63 — 3 Programmes Matched</p>
                    <p className="font-bangla text-xs text-slate-300">বয়স্ক ভাতা · বিধবা ভাতা · সরকারি বিনামূল্যে আইনি সহায়তা</p>
                  </div>
                  <div className="rounded-xl bg-brand-500/25 px-3.5 py-2 text-right ring-1 ring-brand-400/40">
                    <p className="text-[11px] text-brand-200">Yearly Support</p>
                    <p className="text-xl font-extrabold text-white">৳8,400</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badge top-right */}
            <a
              href="tel:16430"
              className="glass absolute -right-3 -top-5 hidden animate-float items-center gap-2.5 px-4 py-3 transition hover:scale-105 sm:flex"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Free Legal Aid</p>
                <p className="text-sm font-extrabold text-slate-900">Call 16430 (Toll-Free)</p>
              </div>
            </a>

            {/* Floating badge top-left */}
            <div className="glass absolute -left-5 top-8 hidden animate-float items-center gap-2.5 px-3.5 py-2.5 [animation-delay:1.8s] sm:flex">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900">Case AO-7K2P9Q</p>
                <p className="text-[11px] text-emerald-700">Referred to NLASO ✓</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ANIMATED IMPACT COUNTERS */}
      <section className="container-x" aria-label="Platform impact counters">
        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 text-white shadow-soft sm:p-10">
          <div className="bg-grid absolute inset-0 opacity-15" />
          <div className="relative grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { end: 4, suffix: "", label: "Steps to Check", bn: "যোগ্যতা যাচাইয়ের ধাপ" },
              { end: 64, suffix: "", label: "Districts in Bangladesh", bn: "বাংলাদেশের জেলা" },
              { end: schemes.length, suffix: "", label: "Safety-Net Schemes", bn: "সামাজিক সুরক্ষা কর্মসূচি" },
              { end: 16430, suffix: "", label: "Legal Aid Hotline", bn: "বিনামূল্যে আইনি সহায়তা" },
              { end: 0, prefix: "৳", suffix: "", label: "Broker / App Fee", bn: "দালালমুক্ত শতভাগ ফ্রি সেবা" },
            ].map((item) => (
              <div key={item.label} className="border-l border-white/10 pl-4 first:border-l-0 first:pl-0">
                <p className="bg-gradient-to-r from-brand-300 via-teal-200 to-indigo-200 bg-clip-text text-3xl font-extrabold text-transparent sm:text-4xl">
                  <AnimatedCounter end={item.end} prefix={item.prefix} suffix={item.suffix} />
                </p>
                <p className="mt-1.5 text-sm font-semibold text-white">{item.label}</p>
                <p className="font-bangla text-xs text-slate-400">{item.bn}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM & INCLUSION GAP */}
      <section className="container-x mt-24 grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <span className="chip bg-rose-50 text-rose-700 ring-1 ring-rose-200">Why SDG 10.2 Matters</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Rights exist on paper — yet millions remain excluded.
          </h2>
          <p className="mt-2 font-bangla text-base text-slate-500">
            তথ্যের অভাব, জটিল কাগজপত্র ও মধ্যস্বত্বভোগীদের কারণে প্রকৃত প্রাপকেরা বঞ্চিত হন
          </p>
          <p className="mt-4 leading-relaxed text-slate-600">
            Bangladesh funds over a hundred social-safety-net programmes and free district legal aid cells. Yet vulnerable citizens — elderly widows, persons with disabilities, Hijra, Dalit, Bede and tea-garden workers — frequently face information blackouts, inaccessible buildings, or illegal fee demands.
          </p>

        </div>

        <div className="card p-6 sm:p-8 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Leave No One Behind</p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">Communities we empower</h3>
            </div>
            <Link href="/check" className="text-xs font-semibold text-brand-700 hover:underline">
              Test eligibility →
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {groups.map((g) => (
              <Link
                key={g.label}
                href="/check"
                className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50/60"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-2xl shadow-sm" aria-hidden>
                  {g.icon}
                </span>
                <div>
                  <span className="block text-sm font-semibold text-slate-800">{g.label}</span>
                  <span className="block font-bangla text-xs text-slate-500">{g.bn}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* REAL CITIZEN IMPACT STORIES WITH GENERATED PHOTOS */}
      <section className="container-x mt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">
              Inclusion in Action · মানুষের গল্প
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Built for real people across every community.
            </h2>
            <p className="mt-2 text-slate-600">
              See how clear eligibility rules, document checklists and community volunteers bridge the last-mile gap.
            </p>
          </div>
          <Link href="/check" className="btn-primary">
            Try a citizen profile <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {stories.map((st) => (
            <article key={st.name} className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-glow">
              <div className="relative h-56 w-full overflow-hidden">
                <Image
                  src={st.image}
                  alt={st.alt}
                  width={640}
                  height={400}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-900 backdrop-blur">
                  {st.badge} · Illustrative example
                </span>
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                  <p className="font-bold">{st.name}</p>
                  <span className="flex items-center gap-1 text-xs text-slate-200">
                    <MapPin className="h-3.5 w-3.5 text-brand-300" /> {st.location}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="font-bangla text-sm font-medium leading-relaxed text-brand-800">{st.bnQuote}</p>
                <p className="mt-2.5 flex gap-2 text-sm leading-relaxed text-slate-600">
                  <Quote className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                  <span>{st.quote}</span>
                </p>
                <div className="mt-auto pt-5">
                  <div className="rounded-2xl bg-brand-50/80 px-3.5 py-2.5 text-xs font-bold text-brand-800 ring-1 ring-brand-200/70">
                    ✓ {st.outcome}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4 CORE PLATFORM TOOLS */}
      <section className="container-x mt-28">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">Platform Capabilities</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            One platform. Four ways to stand up for your rights.
          </h2>
          <p className="mt-2 font-bangla text-slate-500">একটি প্ল্যাটফর্মেই যাচাই, অভিযোগ, ট্র্যাকিং ও আইনি সহায়তা</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {features.map((f) => (
            <Link key={f.title} href={f.href} className="card group relative overflow-hidden p-7 transition hover:-translate-y-1 hover:shadow-glow">
              <div className={`absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${f.color} opacity-10 blur-2xl transition group-hover:opacity-25`} />
              <div className="flex items-center justify-between">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${f.color} text-white shadow-lg`}>
                  <f.icon className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{f.tag}</span>
              </div>
              <h3 className="mt-5 text-xl font-bold text-slate-900">{f.title}</h3>
              <p className="font-bangla text-sm text-slate-500">{f.bn}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700">
                {f.cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-x mt-28">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-teal-700 to-indigo-800 p-8 text-white sm:p-14">
          <div className="bg-grid absolute inset-0 opacity-20" />
          <div className="relative">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How Amar Odhikar works</h2>
                <p className="mt-1 font-bangla text-brand-100">মাত্র ৩টি সহজ ধাপে নিজের বা প্রতিবেশীর অধিকার নিশ্চিত করুন</p>
              </div>
              <Link href="/rights" className="btn border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20">
                <BookOpen className="h-4 w-4" /> Read Legal Rights Guide
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  n: "01",
                  t: "Answer 4 simple steps",
                  bn: "৪টি ধাপে সাধারণ তথ্য দিন",
                  d: "Share age, gender, disability, income range and community — zero sign-up or NID required.",
                },
                {
                  n: "02",
                  t: "Get your document checklist",
                  bn: "প্রয়োজনীয় কাগজপত্রের তালিকা পান",
                  d: "See exact monthly benefits, official portals (mis.bhata.gov.bd), and printable checklists.",
                },
                {
                  n: "03",
                  t: "Apply free — or report exclusion",
                  bn: "বিনামূল্যে আবেদন করুন অথবা অভিযোগ জানান",
                  d: "If anyone demands a bribe or blocks access, file an anonymous report and connect to NLASO 16430.",
                },
              ].map((s) => (
                <div key={s.n} className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur">
                  <p className="text-4xl font-black text-brand-200/50">{s.n}</p>
                  <h3 className="mt-3 text-lg font-bold">{s.t}</h3>
                  <p className="font-bangla text-xs text-brand-200">{s.bn}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-brand-50/85">{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS PREVIEW */}
      <section className="container-x mt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="chip bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200">Benefits Directory</span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Programmes you or your neighbour might be missing
            </h2>
            <p className="mt-1 font-bangla text-slate-500">বয়স্ক ভাতা, প্রতিবন্ধী উপবৃত্তি, মা ও শিশু সহায়তা ও বিনামূল্যে আইনি সেবা</p>
          </div>
          <Link href="/schemes" className="btn-ghost">
            Explore all {schemes.length} programmes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {schemes.slice(0, 6).map((s) => (
            <Link key={s.id} href={`/schemes/${s.id}`} className="card group flex flex-col p-6 transition hover:-translate-y-1 hover:shadow-glow">
              <div className="flex items-center justify-between">
                <span className={`chip bg-gradient-to-r ${categoryStyle[s.category]} text-white`}>{s.category}</span>
                <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-brand-600" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{s.name}</h3>
              <p className="font-bangla text-sm text-slate-500">{s.nameBn}</p>
              <p className="mt-3 line-clamp-2 text-sm text-slate-600">{s.summary}</p>
              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-sm font-extrabold text-brand-700">{s.benefit}</span>
                <span className="text-xs font-medium text-slate-400">Free to apply</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FREE LEGAL AID & VOLUNTEER ASSIST PHOTO SPOTLIGHT */}
      <section className="container-x mt-28">
        <div className="card overflow-hidden">
          <div className="grid items-center lg:grid-cols-12">
            <div className="relative h-72 w-full lg:col-span-5 lg:h-full">
              <Image
                src="/images/legal-aid-desk.jpg"
                alt="Bangladeshi female legal aid counselor assisting a rural citizen at a sunlit help desk"
                width={760}
                height={520}
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-4 left-4 rounded-2xl bg-slate-950/75 px-4 py-2.5 text-white backdrop-blur">
                <p className="text-xs text-brand-300">National Legal Aid (NLASO)</p>
                <p className="text-sm font-bold">64 District Judge Courts · Toll-Free 16430</p>
              </div>
            </div>

            <div className="p-8 sm:p-12 lg:col-span-7">
              <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">
                <Scale className="h-3.5 w-3.5" /> Last-Mile Human Support
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                No smartphone? No literacy? You are still covered.
              </h2>
              <p className="mt-2 font-bangla text-slate-500">
                স্মার্টফোন বা পড়ার সক্ষমতা না থাকলেও ইউনিয়ন ডিজিটাল সেন্টার ও স্বেচ্ছাসেবকদের মাধ্যমে সেবা পান
              </p>
              <p className="mt-4 leading-relaxed text-slate-600">
                Amar Odhikar is designed for both individual citizens and <strong>community intermediaries</strong> — Union Digital Centre (UDC) entrepreneurs, paralegals, youth volunteers and NGO field workers who assist neighbours offline and escalate discrimination cases.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                  <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">District Legal Aid Desks</p>
                    <p className="text-xs text-slate-600">Free government-paid lawyers &amp; mediation for low-income citizens.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                  <HandHeart className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Volunteer Case Console</p>
                    <p className="text-xs text-slate-600">Verified NGO volunteers verify &amp; refer anonymous discrimination reports.</p>
                  </div>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/help" className="btn-primary">
                  <MapPin className="h-4 w-4" /> Find nearest help desk
                </Link>
                <Link href="/login" className="btn-ghost">
                  <Users className="h-4 w-4" /> Volunteer / Admin sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONSTITUTIONAL RIGHTS & FAQ */}
      <div className="mt-28">
        <RightsFaq />
      </div>
    </>
  );
}
