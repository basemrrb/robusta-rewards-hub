export const STAGING_ID = "ctmxpxcfdrjywowypdsn";
export const STAGING_URL = "https://c--e7884742-9a45-4a90-8709-50d1f605027c-prod.lovable.cloud";

export function assertStaging(id, url) {
  if (id !== STAGING_ID || url?.replace(/\/+$/, "") !== STAGING_URL) {
    throw new Error("Refusing account preparation outside verified staging");
  }
}

export function accountManifest() {
  const customers = Array.from({ length: 100 }, (_, i) => {
    const suffix = String(i + 1).padStart(3, "0");
    const phone = `970590000${suffix}`;
    return { role: "customer", email: `p${phone}@customers.robusta.app`, phone, fullName: `[STAGING TEST] Test Customer ${suffix}` };
  });
  const staff = (role, count) => Array.from({ length: count }, (_, i) => {
    const suffix = String(i + 1).padStart(2, "0");
    const username = `${role}_test_${suffix}`;
    return { role, username, email: `${username}@staff.robusta.app`, fullName: `[STAGING TEST] ${role === "admin" ? "Admin" : "Cashier"} Test ${suffix}` };
  });
  return [...customers, ...staff("cashier", 10), ...staff("admin", 2)];
}