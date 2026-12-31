"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { syncSession, type User } from "@/lib/store";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNext] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    syncSession().then((u) => (u ? setUser(u) : router.replace("/login")));
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/account/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    setMessage(res.ok ? "Password changed. / পাসওয়ার্ড পরিবর্তন হয়েছে।" : data.error || "Failed to change password.");
    if (res.ok) {
      setCurrent("");
      setNext("");
    }
  }

  if (!user) return null;
  return (
    <div className="container-x py-12">
      <form onSubmit={submit} className="card mx-auto max-w-md space-y-4 p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Change password</h1>
        <p className="text-sm text-slate-500">{user.email}</p>
        <div>
          <label className="label" htmlFor="cur">Current password</label>
          <input id="cur" type="password" className="input" required autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="new">New password</label>
          <input id="new" type="password" className="input" required minLength={user.role === "citizen" ? 6 : 10} autoComplete="new-password" value={newPassword} onChange={(e) => setNext(e.target.value)} />
        </div>
        {message && <p className="rounded-xl bg-slate-100 p-3 text-sm" role="status">{message}</p>}
        <button className="btn-primary w-full">Save new password</button>
      </form>
    </div>
  );
}
