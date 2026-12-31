"use client";
// Full API client talking to Next.js API routes (/api/*) + MongoDB + JWT cookies + Cloudinary.

export type ReportStatus = "Submitted" | "Under Review" | "Referred" | "Resolved";

export type Report = {
  id: string;
  category: string;
  description: string;
  district: string;
  location: string;
  anonymous: boolean;
  name?: string;
  phone?: string;
  evidenceUrl?: string;
  evidenceName?: string;
  status: ReportStatus;
  createdAt: string;
  timeline: { status: ReportStatus; note: string; updatedBy?: string; at: string }[];
};

export type Role = "citizen" | "volunteer" | "admin";
export type User = { name: string; email: string; role: Role; savedSchemes?: string[] };

const UKEY = "ao_user";
const SKEY = "ao_saved";

export const demoUsers: (User & { password: string })[] = [
  { name: "Rahima Begum", email: "citizen@amarodhikar.demo", password: "citizen123", role: "citizen" },
  { name: "Tanvir Hasan", email: "volunteer@amarodhikar.demo", password: "volunteer123", role: "volunteer" },
  { name: "Admin", email: "admin@amarodhikar.demo", password: "admin123", role: "admin" },
];

const isBrowser = () => typeof window !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, v: unknown) {
  if (isBrowser()) localStorage.setItem(key, JSON.stringify(v));
}

export async function listReports(): Promise<Report[]> {
  try {
    const res = await fetch("/api/reports", { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.reports) ? data.reports : [];
  } catch {
    return [];
  }
}

export async function createReport(
  data: Omit<Report, "id" | "status" | "createdAt" | "timeline">
): Promise<Report> {
  const res = await fetch("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const payload = await res.json();
  if (!res.ok || !payload.report) {
    throw new Error(payload.error || "Failed to submit report.");
  }
  return payload.report as Report;
}

export async function getReport(id: string): Promise<Report | undefined> {
  const code = id.trim().toUpperCase();
  if (!code) return undefined;
  try {
    const res = await fetch(`/api/reports/${encodeURIComponent(code)}`, { cache: "no-store" });
    if (res.status === 429) throw new Error("Too many attempts. Please wait a few minutes and try again.");
    if (res.status === 404) return undefined;
    if (!res.ok) throw new Error("Could not load the report. Please try again.");
    const data = await res.json();
    return data.report as Report | undefined;
  } catch (err) {
    throw err instanceof Error ? err : new Error("Could not load the report.");
  }
}

export async function updateReportStatus(
  id: string,
  status: ReportStatus,
  note: string
): Promise<Report[]> {
  const res = await fetch(`/api/reports/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, note }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to update status.");
  }
  return listReports();
}

export async function uploadEvidence(
  file: File
): Promise<{ url: string; fileName: string; provider: string }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!res.ok || !data.url) {
    throw new Error(data.error || "Failed to upload image.");
  }
  return data;
}

export async function login(email: string, password: string): Promise<{ user?: User; error?: string }> {
  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.user) return { error: data.error || "Sign in failed." };
    write(UKEY, data.user);
    if (Array.isArray(data.user.savedSchemes)) {
      write(SKEY, data.user.savedSchemes);
    }
    if (isBrowser()) window.dispatchEvent(new Event("ao-auth"));
    return { user: data.user as User };
  } catch {
    return { error: "Network error. Please try again." };
  }
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<{ user?: User; error?: string }> {
  try {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        password,
        savedSchemes: getSaved(),
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.user) {
      return { error: data.error || "Registration failed." };
    }
    write(UKEY, data.user);
    if (Array.isArray(data.user.savedSchemes)) {
      write(SKEY, data.user.savedSchemes);
    }
    if (isBrowser()) window.dispatchEvent(new Event("ao-auth"));
    return { user: data.user as User };
  } catch {
    return { error: "Network error during registration." };
  }
}

export async function syncSession(): Promise<User | null> {
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (!res.ok) return currentUser();
    const data = await res.json();
    if (data.user) {
      write(UKEY, data.user);
      if (Array.isArray(data.user.savedSchemes)) {
        write(SKEY, data.user.savedSchemes);
      }
      if (isBrowser()) window.dispatchEvent(new Event("ao-auth"));
      return data.user as User;
    } else {
      if (isBrowser()) {
        localStorage.removeItem(UKEY);
        window.dispatchEvent(new Event("ao-auth"));
      }
      return null;
    }
  } catch {
    return currentUser();
  }
}

export function currentUser(): User | null {
  return read<User | null>(UKEY, null);
}

export function logout() {
  if (isBrowser()) {
    localStorage.removeItem(UKEY);
    localStorage.removeItem(SKEY); // shared phones: do not leak bookmarks to the next person
    window.dispatchEvent(new Event("ao-auth"));
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
  }
}

export function getSaved(): string[] {
  return read<string[]>(SKEY, []);
}

export function toggleSaved(id: string): string[] {
  const s = getSaved();
  const next = s.includes(id) ? s.filter((x) => x !== id) : [...s, id];
  write(SKEY, next);

  // Sync asynchronously to MongoDB if signed in
  if (currentUser()) {
    fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schemeId: id }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.savedSchemes)) {
          write(SKEY, d.savedSchemes);
        }
      })
      .catch(() => {});
  }

  return next;
}

export type SystemStats = {
  connected: boolean;
  mode?: "mongodb-atlas" | "server-fallback";
  database?: string;
  dbError?: string | null;
  cloudinaryConfigured?: boolean;
  counts?: {
    totalReports: number;
    resolvedReports: number;
    referredReports: number;
    schemesCount: number;
    helpCentersCount: number;
    usersCount: number;
  };
};

export async function getStats(): Promise<SystemStats | null> {
  try {
    const res = await fetch("/api/stats", { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as SystemStats;
  } catch {
    return null;
  }
}
