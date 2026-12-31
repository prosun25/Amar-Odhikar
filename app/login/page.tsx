"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogIn, UserPlus, User, Users, ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";
import { demoUsers, login, register } from "@/lib/store";
import { useDemoMode } from "@/lib/useDemoMode";

const roleMeta = {
  citizen: { icon: User, label: "Citizen", color: "from-brand-500 to-teal-500" },
  volunteer: { icon: Users, label: "Volunteer / NGO", color: "from-indigo-500 to-violet-500" },
  admin: { icon: ShieldCheck, label: "Admin", color: "from-slate-700 to-slate-900" },
};

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const demo = useDemoMode();

  async function submitLogin(e?: React.FormEvent, em = email, pw = password) {
    e?.preventDefault();
    setLoading(true);
    setError("");
    const res = await login(em, pw);
    setLoading(false);
    const u = res.user;
    if (!u) return setError(res.error || "Invalid email or password.");
    router.push(u.role === "citizen" ? "/dashboard" : "/admin");
  }

  async function submitRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await register(name, email, password);
    setLoading(false);
    if (!res.user) return setError(res.error || "Could not create account.");
    router.push("/dashboard");
  }

  return (
    <div className="relative overflow-hidden">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="absolute left-1/2 top-10 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-brand-300/30 blur-3xl" />
      <div className="container-x relative grid min-h-[80vh] place-items-center py-12">
        <div className="glass w-full max-w-md p-8">
          <Logo />

          {/* Mode Tabs */}
          <div className="mt-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => { setMode("login"); setError(""); }}
              className={`rounded-xl py-2 text-sm font-semibold transition ${mode === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setError(""); }}
              className={`rounded-xl py-2 text-sm font-semibold transition ${mode === "register" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
            >
              Create account
            </button>
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
            {mode === "login" ? "Welcome back" : "Create citizen account"}
          </h1>
          <p className="text-sm text-slate-500">
            {mode === "login"
              ? "Sign in to sync saved benefits, track reports or manage cases."
              : "Save your matched benefits to MongoDB across devices."}
          </p>

          <form onSubmit={mode === "login" ? submitLogin : submitRegister} className="mt-5 space-y-4">
            {mode === "register" && (
              <div>
                <label htmlFor="name" className="label">Full name</label>
                <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Your name" required />
              </div>
            )}
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@example.com" required />
            </div>
            <div>
              <label htmlFor="pw" className="label">Password</label>
              <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" placeholder={mode === "register" ? "At least 6 characters" : "••••••••"} required />
            </div>
            {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700" role="alert">{error}</p>}
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : mode === "login" ? (
                <LogIn className="h-4 w-4" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              {mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>

          {demo && <div className="mt-8">
            <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400">1-Click Judge Demo Login</p>
            <div className="mt-3 grid gap-2">
              {demoUsers.map((u) => {
                const m = roleMeta[u.role];
                return (
                  <button
                    key={u.email}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setMode("login");
                      setEmail(u.email);
                      setPassword(u.password);
                      submitLogin(undefined, u.email, u.password);
                    }}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition hover:border-brand-300 hover:shadow-soft"
                  >
                    <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${m.color} text-white`}><m.icon className="h-5 w-5" /></span>
                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-slate-800">{m.label}</span>
                      <span className="block font-mono text-xs text-slate-500">{u.email} / {u.password}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>}
        </div>
      </div>
    </div>
  );
}
