// Runs against a server with DEMO_MODE off and a real admin from the environment.
import test from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.PROD_BASE || "http://localhost:3101";
const ADMIN = { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD };

async function call(path, { method = "GET", body, cookie, ip = `10.${Math.random()}` } = {}) {
  const headers = { "x-real-ip": ip };
  if (cookie) headers.cookie = cookie;
  if (body) headers["content-type"] = "application/json";
  const res = await fetch(BASE + path, { method, headers, body: body && JSON.stringify(body) });
  return { status: res.status, data: await res.json().catch(() => null), cookie: (res.headers.get("set-cookie") || "").split(";")[0] };
}
const signIn = (email, password, ip) => call("/api/auth/login", { method: "POST", body: { email, password }, ip });
const report = (extra = {}) => ({ category: "Other", description: "A test incident description long enough.", district: "Dhaka", ...extra });

test("demo accounts and sample data do not exist", async () => {
  assert.equal((await call("/api/config")).data.demoMode, false);
  for (const who of ["admin", "volunteer", "citizen"]) assert.equal((await signIn(`${who}@amarodhikar.demo`, `${who}123`)).status, 401, who);
  assert.equal((await call("/api/reports/AO-7K2P9Q")).status, 404);
  const phones = (await call("/api/helpcenters")).data.helpCenters.map((h) => h.phone);
  assert.ok(phones.length >= 4 && phones.every((p) => !p.includes("1700-000")), phones.join());
});

test("reserved email addresses cannot be registered", async () => {
  for (const email of ["x@amarodhikar.demo", ADMIN.email]) {
    assert.equal((await call("/api/auth/register", { method: "POST", body: { name: "Eve", email, password: "secret12" } })).status, 400, email);
  }
});

test("real admin: volunteer lifecycle, contact details, removal ends the session", async () => {
  const admin = (await signIn(ADMIN.email, ADMIN.password)).cookie;
  assert.ok(admin);
  const vol = { name: "Vol One", email: `v${Date.now()}@example.com`, password: "long-password-1" };
  assert.equal((await call("/api/team", { method: "POST", body: vol })).status, 403);
  assert.equal((await call("/api/team", { method: "POST", cookie: admin, body: { ...vol, password: "short" } })).status, 400);
  assert.equal((await call("/api/team", { method: "POST", cookie: admin, body: vol })).status, 201);
  assert.ok((await call("/api/team", { cookie: admin })).data.volunteers.some((v) => v.email === vol.email));

  const v = (await signIn(vol.email, vol.password)).cookie;
  const id = (await call("/api/reports", { method: "POST", body: report({ anonymous: false, name: "Karim", phone: "01712345678" }) })).data.report.id;
  assert.equal((await call(`/api/reports/${id}`, { cookie: v })).data.report.phone, "01712345678");
  assert.equal((await call("/api/team", { cookie: v })).status, 403);

  assert.equal((await call(`/api/team?email=${vol.email}`, { method: "DELETE", cookie: admin })).status, 200);
  assert.equal((await call(`/api/reports/${id}`, { method: "PATCH", cookie: v, body: { status: "Resolved" } })).status, 403);
});

test("help centres: add, validate, delete", async () => {
  const cookie = (await signIn(ADMIN.email, ADMIN.password)).cookie;
  const body = { name: "Real Centre", type: "NGO", district: "Dhaka", address: "Road 1", phone: "16430" };
  assert.equal((await call("/api/helpcenters", { method: "POST", cookie, body: { ...body, type: "Bogus" } })).status, 400);
  const id = (await call("/api/helpcenters", { method: "POST", cookie, body })).data.helpCenter.id;
  assert.equal((await call(`/api/helpcenters?id=${id}`, { method: "DELETE" })).status, 403);
  assert.equal((await call(`/api/helpcenters?id=${id}`, { method: "DELETE", cookie })).status, 200);
  assert.equal((await call(`/api/helpcenters?id=${id}`, { method: "DELETE", cookie })).status, 404);
});

test("password change ends older sessions", async () => {
  const email = `p${Date.now()}@example.com`;
  const first = (await call("/api/auth/register", { method: "POST", body: { name: "Pat", email, password: "secret12" } })).cookie;
  const other = (await signIn(email, "secret12")).cookie;
  const change = (currentPassword) => call("/api/account/password", { method: "POST", cookie: first, body: { currentPassword, newPassword: "newsecret99" } });
  assert.equal((await change("wrong")).status, 400);
  const done = await change("secret12");
  assert.equal(done.status, 200);
  assert.equal((await call("/api/auth/me", { cookie: other })).data.user, null);
  assert.equal((await call("/api/auth/me", { cookie: done.cookie })).data.user.email, email);
  assert.equal((await signIn(email, "newsecret99")).status, 200);
});

test("corrected allowance data is served from the database", async () => {
  const old = (await call("/api/schemes")).data.schemes.find((s) => s.id === "old-age-allowance");
  assert.equal(old.amountMonthly, 700);
});

test("rate limits: password guessing, report spam, tracking ID guessing", async () => {
  const hammer = async (n, fn) => {
    const out = [];
    for (let i = 0; i < n; i++) out.push((await fn()).status);
    return out;
  };
  const a = await hammer(21, () => signIn("nobody@example.com", "x", "203.0.113.1"));
  assert.deepEqual([a[19], a[20]], [401, 429]);
  const b = await hammer(21, () => call("/api/reports", { method: "POST", body: report(), ip: "203.0.113.2" }));
  assert.deepEqual([b[19], b[20]], [201, 429]);
  const c = await hammer(121, () => call("/api/reports/AO-ZZZZZZ", { ip: "203.0.113.3" }));
  assert.deepEqual([c[119], c[120]], [404, 429]);
  assert.equal((await signIn(ADMIN.email, ADMIN.password, "203.0.113.4")).status, 200, "other visitors are unaffected");
});
