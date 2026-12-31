import Link from "next/link";
import { Phone } from "lucide-react";
import Logo from "./Logo";
import { hotlines } from "@/lib/helpcenters";

export default function Footer() {
  return (
    <footer className="mt-24 bg-slate-950 text-slate-300">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
            Empowering every citizen — regardless of age, sex, disability, ethnicity, religion or economic status — to know, claim and protect their rights.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
            <span className="h-2 w-2 rounded-full bg-pink-500" /> SDG 10 · Target 10.2 — Social, economic & political inclusion
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ["/check", "Eligibility checker"],
              ["/schemes", "All benefits"],
              ["/rights", "Know your rights"],
              ["/report", "Report discrimination"],
              ["/track", "Track a report"],
              ["/help", "Find help centres"],
              ["/docs", "Documentation"],
            ].map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="hover:text-white">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Emergency hotlines</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {hotlines.map((h) => (
              <li key={h.number}>
                <a href={`tel:${h.number}`} className="flex items-center gap-2 hover:text-white">
                  <Phone className="h-3.5 w-3.5 text-brand-400" />
                  <span className="font-bold text-white">{h.number}</span>
                  <span className="text-slate-400">{h.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Amar Odhikar · SEU CS Spark&apos;26 Hackathon</p>
          <p>Information is indicative — always verify with the relevant government office.</p>
        </div>
      </div>
    </footer>
  );
}
