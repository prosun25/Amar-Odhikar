/** Demo accounts have public passwords, so they exist only when DEMO_MODE=true is set explicitly. */
export const isDemoMode = () => process.env.DEMO_MODE === "true";
export const isDemoEmail = (email: string) => email.toLowerCase().endsWith("@amarodhikar.demo");

/** The real administrator, created on first start from environment variables. */
export function envAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  return email.includes("@") && !isDemoEmail(email) && password.length >= 10 ? { email, password } : null;
}
