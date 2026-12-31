import test from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.BASE || "http://localhost:3100";

async function call(path, { method = "GET", body, raw, cookie, form } = {}) {
  // a different client address per request, so only the rate-limit tests hit the limits
  const headers = { "x-real-ip": `10.${Math.random()}` };
  if (cookie) headers.cookie = cookie;
  if (body !== undefined || raw !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(BASE + path, { method, headers, body: form ?? raw ?? (body && JSON.stringify(body)) });
  const data = await res.json().catch(() => null);
  return { status: res.status, data, cookie: (res.headers.get("set-cookie") || "").split(";")[0], headers: res.headers, setCookie: res.headers.get("set-cookie") || "" };
}
const login = async (who) => (await call("/api/auth/login", { method: "POST", body: { email: `${who}@amarodhikar.demo`, password: `${who}123` } })).cookie;
const report = (extra = {}) => ({ category: "Other", description: "A test incident description long enough.", district: "Dhaka", ...extra });
const upload = (bytes, type, name) => {
  const form = new FormData();
  form.append("file", new Blob([bytes], { type }), name);
  return call("/api/upload", { method: "POST", form });
};
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

test("all pages load", async () => {
  for (const p of ["/", "/check", "/schemes", "/schemes/old-age-allowance", "/rights", "/report", "/track", "/help", "/docs", "/login", "/dashboard", "/admin"]) {
    assert.equal((await fetch(BASE + p)).status, 200, p);
  }
  assert.equal((await fetch(BASE + "/schemes/nope")).status, 404);
});

test("security headers are set", async () => {
  const h = (await fetch(BASE + "/")).headers;
  assert.equal(h.get("x-frame-options"), "DENY");
  assert.equal(h.get("x-content-type-options"), "nosniff");
});

test("public data endpoints", async () => {
  assert.equal((await call("/api/schemes")).data.schemes.length, 11);
  assert.equal((await call("/api/helpcenters")).data.helpCenters.length >= 12, true);
  const d = (await call("/api/helpcenters?district=Sylhet")).data.helpCenters;
  assert.ok(d.length && d.every((h) => h.district === "Sylhet"));
  assert.equal((await call("/api/stats")).data.connected, true);
});

test("register, me, duplicate, validation, login, logout", async () => {
  const email = `u${Date.now()}@example.com`;
  const body = { name: "Test User", email, password: "secret12", role: "admin" };
  const r = await call("/api/auth/register", { method: "POST", body });
  assert.equal(r.status, 201);
  assert.equal(r.data.user.role, "citizen", "role must not be client controlled");
  assert.match(r.setCookie, /HttpOnly/i);
  assert.equal((await call("/api/auth/me", { cookie: r.cookie })).data.user.email, email);
  assert.equal((await call("/api/auth/register", { method: "POST", body })).status, 409);
  assert.equal((await call("/api/auth/register", { method: "POST", body: { ...body, email: "bad" } })).status, 400);
  assert.equal((await call("/api/auth/register", { method: "POST", body: { ...body, email: "x@y.com", password: "1" } })).status, 400);
  assert.equal((await call("/api/auth/login", { method: "POST", body: { email, password: "wrong" } })).status, 401);
  assert.equal((await call("/api/auth/login", { method: "POST", body: { email: { $ne: null }, password: "x" } })).status, 401);
  assert.match((await call("/api/auth/logout", { method: "POST" })).setCookie, /Max-Age=0/i);
});

test("simultaneous duplicate registration gives 409, not 500", async () => {
  const body = { name: "Race", email: `race${Date.now()}@example.com`, password: "secret12" };
  const rs = await Promise.all(Array.from({ length: 5 }, () => call("/api/auth/register", { method: "POST", body })));
  assert.deepEqual(rs.map((r) => r.status).sort(), [201, 409, 409, 409, 409]);
});

test("forged token is rejected", async () => {
  assert.equal((await call("/api/auth/me", { cookie: "ao_token=abc.def.ghi" })).data.user, null);
});

test("bookmarks need login and toggle", async () => {
  assert.equal((await call("/api/saved", { method: "POST", body: { schemeId: "legal-aid" } })).status, 401);
  const cookie = await login("volunteer");
  const a = await call("/api/saved", { method: "POST", cookie, body: { schemeId: "legal-aid" } });
  const b = await call("/api/saved", { method: "POST", cookie, body: { schemeId: "legal-aid" } });
  assert.equal(a.data.savedSchemes.includes("legal-aid"), !b.data.savedSchemes.includes("legal-aid"));
});

test("report lifecycle: submit, track, staff update", async () => {
  const c = await call("/api/reports", { method: "POST", body: report({ anonymous: false, name: "Karim", phone: "01700000000" }) });
  assert.equal(c.status, 201);
  const id = c.data.report.id;
  assert.match(id, /^AO-[A-Z2-9]{6}$/);
  const pub = (await call(`/api/reports/${id.toLowerCase()}`)).data.report;
  assert.equal(pub.name, undefined);
  assert.equal(pub.phone, undefined);
  assert.equal((await call(`/api/reports/${id}`, { method: "PATCH", body: { status: "Resolved" } })).status, 403);
  assert.equal((await call(`/api/reports/${id}`, { method: "PATCH", cookie: await login("citizen"), body: { status: "Resolved" } })).status, 403);
  const v = await login("volunteer");
  assert.equal((await call(`/api/reports/${id}`, { method: "PATCH", cookie: v, body: { status: "Nope" } })).status, 400);
  const u = await call(`/api/reports/${id}`, { method: "PATCH", cookie: v, body: { status: "Referred", note: "Sent to NLASO" } });
  assert.equal(u.data.report.status, "Referred");
  assert.equal(u.data.report.phone, undefined, "demo staff must not see phone numbers");
  assert.equal(u.data.report.timeline.at(-1).note, "Sent to NLASO");
  assert.equal((await call("/api/reports/AO-ZZZZZZ")).status, 404);
});

test("anonymous report drops name and phone even for staff", async () => {
  const c = await call("/api/reports", { method: "POST", body: report({ name: "Secret", phone: "01999999999" }) });
  const s = (await call(`/api/reports/${c.data.report.id}`, { cookie: await login("admin") })).data.report;
  assert.equal(s.name, undefined);
  assert.equal(s.phone, undefined);
});

test("short or missing report fields are rejected", async () => {
  assert.equal((await call("/api/reports", { method: "POST", body: report({ description: "short" }) })).status, 400);
  assert.equal((await call("/api/reports", { method: "POST", body: report({ district: "" }) })).status, 400);
});

test("PRIVACY: public cannot list other people's reports and tracking IDs", async () => {
  assert.deepEqual((await call("/api/reports")).data.reports, []);
});

test("PRIVACY: a new citizen sees only their own reports", async () => {
  const r = await call("/api/auth/register", { method: "POST", body: { name: "Own", email: `own${Date.now()}@example.com`, password: "secret12" } });
  assert.equal((await call("/api/reports", { cookie: r.cookie })).data.reports.length, 0);
  await call("/api/reports", { method: "POST", cookie: r.cookie, body: report({ anonymous: false }) });
  assert.equal((await call("/api/reports", { cookie: r.cookie })).data.reports.length, 1);
  assert.ok((await call("/api/reports", { cookie: await login("admin") })).data.reports.length >= 6);
});

test("SECURITY: script / external evidence links are refused", async () => {
  for (const evidenceUrl of ["javascript:alert(document.cookie)", "https://evil.example/track.png", "data:text/html;base64,PHNjcmlwdD4="]) {
    assert.equal((await call("/api/reports", { method: "POST", body: report({ evidenceUrl }) })).status, 400, evidenceUrl);
  }
});

test("upload: real image works and can be attached", async () => {
  const u = await upload(PNG, "image/png", "a.png");
  assert.equal(u.status, 200);
  assert.equal((await call("/api/reports", { method: "POST", body: report({ evidenceUrl: u.data.url, evidenceName: "a.png" }) })).status, 201);
});

test("upload: wrong type, fake image, too large, missing file are refused", async () => {
  assert.equal((await upload("hello", "text/plain", "a.txt")).status, 400);
  assert.equal((await upload("<script>alert(1)</script>", "image/png", "a.png")).status, 400);
  assert.equal((await upload(Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)]), "image/png", "big.png")).status, 400);
  assert.equal((await call("/api/upload", { method: "POST", form: new FormData() })).status, 400);
});

test("broken request bodies give 400, not 500", async () => {
  for (const path of ["/api/auth/login", "/api/auth/register", "/api/reports"]) {
    for (const raw of ["{bad", "null"]) assert.equal((await call(path, { method: "POST", raw })).status, 400, `${path} ${raw}`);
  }
});

test("oversized text is refused", async () => {
  assert.equal((await call("/api/reports", { method: "POST", body: report({ description: "x".repeat(100000) }) })).status, 400);
});

test("demo admin cannot manage team, help centres or passwords", async () => {
  const cookie = await login("admin");
  const body = { name: "N", type: "NGO", district: "Dhaka", address: "A", phone: "1" };
  assert.equal((await call("/api/helpcenters", { method: "POST", cookie, body })).status, 403);
  assert.equal((await call("/api/helpcenters?id=h1", { method: "DELETE", cookie })).status, 403);
  assert.equal((await call("/api/team", { cookie })).status, 403);
  assert.equal((await call("/api/account/password", { method: "POST", cookie, body: { currentPassword: "admin123", newPassword: "abcdefghijkl" } })).status, 403);
  assert.equal((await call("/api/config")).data.demoMode, true);
});
