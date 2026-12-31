"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Scale, Contrast, AArrowUp, AArrowDown, LogOut, LayoutDashboard } from "lucide-react";
import { useA11y } from "./A11yProvider";
import { currentUser, syncSession, logout, type User } from "@/lib/store";
import Logo from "./Logo";

const links = [
  { href: "/check", label: "Check Eligibility", bn: "যোগ্যতা যাচাই" },
  { href: "/schemes", label: "Benefits", bn: "সুবিধাসমূহ" },
  { href: "/rights", label: "Know Rights", bn: "আপনার অধিকার" },
  { href: "/report", label: "Report", bn: "অভিযোগ" },
  { href: "/track", label: "Track", bn: "ট্র্যাক" },
  { href: "/help", label: "Get Help", bn: "সহায়তা" },
  { href: "/docs", label: "Docs", bn: "ডকুমেন্টেশন" },
];

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const { scale, setScale, contrast, setContrast } = useA11y();

  useEffect(() => {
    const sync = () => setUser(currentUser());
    sync();
    syncSession().then((u) => setUser(u));
    window.addEventListener("ao-auth", sync);
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => {
      window.removeEventListener("ao-auth", sync);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => setOpen(false), [path]);

  const dash = user?.role === "citizen" ? "/dashboard" : "/admin";

  return (
    <header className={`sticky top-0 z-50 transition-all ${scrolled ? "border-b border-slate-200/70 bg-white/80 backdrop-blur-xl" : "bg-transparent"}`}>
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Amar Odhikar home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => {
            const active = path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`group rounded-xl px-3.5 py-2 text-sm font-medium transition ${active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-xl border border-slate-200 bg-white p-1 sm:flex" role="group" aria-label="Accessibility">
            <button onClick={() => setScale(Math.max(90, scale - 10))} className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100" aria-label="Decrease text size" title="Smaller text">
              <AArrowDown className="h-4 w-4" />
            </button>
            <button onClick={() => setScale(Math.min(130, scale + 10))} className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100" aria-label="Increase text size" title="Larger text">
              <AArrowUp className="h-4 w-4" />
            </button>
            <button
              onClick={() => setContrast(!contrast)}
              className={`rounded-lg p-1.5 ${contrast ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
              aria-pressed={contrast}
              aria-label="Toggle high contrast"
              title="High contrast"
            >
              <Contrast className="h-4 w-4" />
            </button>
          </div>

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link href={dash} className="btn-ghost !py-2">
                <LayoutDashboard className="h-4 w-4" /> {user.name.split(" ")[0]}
              </Link>
              <button
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn-dark hidden !py-2 md:inline-flex">
              <Scale className="h-4 w-4" /> Sign in
            </Link>
          )}

          <button onClick={() => setOpen(!open)} className="rounded-xl p-2 text-slate-700 hover:bg-slate-100 lg:hidden" aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <nav className="container-x grid gap-1 py-4">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="flex items-center justify-between rounded-xl px-4 py-3 text-slate-700 hover:bg-slate-50">
                <span className="font-medium">{l.label}</span>
                <span className="font-bangla text-sm text-slate-400">{l.bn}</span>
              </Link>
            ))}
            <div className="mt-2 flex gap-2 px-2">
              <button onClick={() => setScale(Math.min(130, scale + 10))} className="btn-ghost flex-1 !py-2">
                <AArrowUp className="h-4 w-4" /> Text
              </button>
              <button onClick={() => setContrast(!contrast)} className="btn-ghost flex-1 !py-2">
                <Contrast className="h-4 w-4" /> Contrast
              </button>
            </div>
            {user ? (
              <Link href={dash} className="btn-primary mx-2 mt-2">
                Dashboard
              </Link>
            ) : (
              <Link href="/login" className="btn-dark mx-2 mt-2">
                Sign in
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
