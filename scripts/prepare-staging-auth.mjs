// Operator-only, never imported by application code. No role writes here.
// Cashiers must be created through the existing authenticated createCashier flow.
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { dirname } from "node:path";
import { accountManifest, assertStaging, STAGING_URL } from "./staging-account-manifest.mjs";

assertStaging(process.env.SUPABASE_PROJECT_ID, process.env.SUPABASE_URL);
if (process.env.ROBUSTA_STAGING_PREPARE !== "1") throw new Error("Explicit staging preparation opt-in required");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!key) throw new Error("Managed privileged authentication configuration unavailable");
const file = process.env.ROBUSTA_STAGING_CREDENTIALS;
if (!file?.startsWith("/tmp/browser/")) throw new Error("Credentials must remain in private temporary browser storage");
mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
let vault = { accounts: [] };
try { vault = JSON.parse(readFileSync(file, "utf8")); } catch (error) { if (error.code !== "ENOENT") throw new Error("Cannot read existing private credentials"); }
const save = () => { writeFileSync(file, JSON.stringify(vault), { mode: 0o600 }); chmodSync(file, 0o600); };
async function auth(path, body) {
  const response = await fetch(`${STAGING_URL}/auth/v1/admin/${path}`, {
    method: body ? "POST" : "GET",
    headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }), "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new Error(`Official authentication request failed: HTTP ${response.status}`);
  return response.json();
}
const existing = new Map();
for (let page = 1; ; page++) {
  const result = await auth(`users?page=${page}&per_page=200`);
  for (const user of result.users) existing.set(user.email, user.id);
  if (result.users.length < 200) break;
}
const report = { created: { customer: 0, cashier: 0, admin: 0 }, skipped: 0, awaitingCashierFlow: 0, errors: [] };
for (const account of accountManifest()) {
  let entry = vault.accounts.find(row => row.email === account.email);
  if (existing.has(account.email)) { report.skipped++; continue; }
  if (!entry) {
    entry = { ...account, password: `Stg9-${randomBytes(24).toString("base64url")}` };
    vault.accounts.push(entry);
    save();
  }
  if (account.role === "cashier") { report.awaitingCashierFlow++; continue; }
  try {
    const created = await auth("users", {
      email: account.email, password: entry.password, email_confirm: true,
      user_metadata: { full_name: account.fullName, staging_test: true,
        ...(account.role === "customer" ? { phone: account.phone, consent: "true" } : {}) },
    });
    const id = created.id ?? created.user?.id;
    if (!id) throw new Error("Authentication returned no user identity");
    entry.id = id;
    save();
    existing.set(account.email, id);
    report.created[account.role]++;
  } catch { report.errors.push({ account: account.email, reason: "Official account creation did not complete; credentials withheld" }); }
}
console.log(JSON.stringify(report));
if (report.errors.length) process.exitCode = 1;