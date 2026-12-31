"use client";
import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

type Volunteer = { name: string; email: string };
type Center = { id: string; name: string; district: string; phone: string };
const types = ["Legal Aid", "Social Services", "Women & Children", "Disability", "NGO"];
const emptyCenter = { name: "", type: "Legal Aid", district: "", address: "", phone: "", hours: "Sun–Thu, 9am–5pm" };
const emptyMember = { name: "", email: "", password: "" };

async function send(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed.");
  return data;
}

export default function AdminTools() {
  const [team, setTeam] = useState<Volunteer[]>([]);
  const [centers, setCenters] = useState<Center[]>([]);
  const [member, setMember] = useState(emptyMember);
  const [center, setCenter] = useState(emptyCenter);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const [t, c] = await Promise.all([send("/api/team", "GET"), send("/api/helpcenters", "GET")]);
    setTeam(t.volunteers);
    setCenters(c.helpCenters);
  }, []);

  useEffect(() => {
    load().catch((e) => setMessage(e.message));
  }, [load]);

  async function run(action: () => Promise<unknown>, done: string) {
    setMessage("");
    try {
      await action();
      await load();
      setMessage(done);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Request failed.");
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      {message && <p className="rounded-xl bg-slate-100 p-3 text-sm text-slate-800 lg:col-span-2" role="status">{message}</p>}
      <section className="card p-6">
        <h2 className="font-bold text-slate-900">Volunteers</h2>
        <form
          className="mt-4 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => { await send("/api/team", "POST", member); setMember(emptyMember); }, "Volunteer added.");
          }}
        >
          <input className="input" aria-label="Volunteer name" placeholder="Name" required value={member.name} onChange={(e) => setMember({ ...member, name: e.target.value })} />
          <input className="input" aria-label="Volunteer email" type="email" placeholder="Email" required value={member.email} onChange={(e) => setMember({ ...member, email: e.target.value })} />
          <input className="input" aria-label="Volunteer password" type="password" placeholder="Temporary password (10+ characters)" required minLength={10} autoComplete="new-password" value={member.password} onChange={(e) => setMember({ ...member, password: e.target.value })} />
          <button className="btn-primary">Add volunteer</button>
        </form>
        <ul className="mt-4 divide-y divide-slate-100 text-sm">
          {team.map((v) => (
            <li key={v.email} className="flex items-center justify-between gap-3 py-2">
              <span className="break-all">{v.name} · {v.email}</span>
              <button aria-label={`Remove ${v.email}`} className="p-2 text-slate-400 hover:text-rose-600" onClick={() => confirm(`Remove ${v.email}?`) && run(() => send(`/api/team?email=${encodeURIComponent(v.email)}`, "DELETE"), "Volunteer removed.")}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
          {team.length === 0 && <li className="py-2 text-slate-500">No volunteers yet.</li>}
        </ul>
      </section>

      <section className="card p-6">
        <h2 className="font-bold text-slate-900">Help centres</h2>
        <form
          className="mt-4 grid gap-2 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => { await send("/api/helpcenters", "POST", center); setCenter(emptyCenter); }, "Help centre added.");
          }}
        >
          <input className="input sm:col-span-2" aria-label="Centre name" placeholder="Centre name" required value={center.name} onChange={(e) => setCenter({ ...center, name: e.target.value })} />
          <select className="input" aria-label="Centre type" value={center.type} onChange={(e) => setCenter({ ...center, type: e.target.value })}>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
          <input className="input" aria-label="Centre district" placeholder="District" required value={center.district} onChange={(e) => setCenter({ ...center, district: e.target.value })} />
          <input className="input sm:col-span-2" aria-label="Centre address" placeholder="Address" required value={center.address} onChange={(e) => setCenter({ ...center, address: e.target.value })} />
          <input className="input" aria-label="Centre phone" placeholder="Verified phone number" required value={center.phone} onChange={(e) => setCenter({ ...center, phone: e.target.value })} />
          <input className="input" aria-label="Centre hours" placeholder="Hours" value={center.hours} onChange={(e) => setCenter({ ...center, hours: e.target.value })} />
          <button className="btn-primary sm:col-span-2">Add help centre</button>
        </form>
        <ul className="mt-4 max-h-64 divide-y divide-slate-100 overflow-y-auto text-sm">
          {centers.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 py-2">
              <span>{c.name} · {c.district} · {c.phone}</span>
              <button aria-label={`Delete ${c.name}`} className="p-2 text-slate-400 hover:text-rose-600" onClick={() => confirm(`Delete ${c.name}?`) && run(() => send(`/api/helpcenters?id=${encodeURIComponent(c.id)}`, "DELETE"), "Help centre deleted.")}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
