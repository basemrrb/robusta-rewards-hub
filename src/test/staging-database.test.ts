// Read-only integration checks. Explicit opt-in and an existing verification
// customer's session are required; this test never creates users or purchases.
import { describe, expect, it } from "vitest";

const enabled = process.env["ROBUSTA_STAGING_VERIFY"] === "1";
const expectedUrl = "https://c--e7884742-9a45-4a90-8709-50d1f605027c-prod.lovable.cloud";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing verification configuration: ${name}`);
  return value;
}

async function rows<T>(path: string, privileged = false): Promise<T[]> {
  if (required("SUPABASE_PROJECT_ID") !== "ctmxpxcfdrjywowypdsn" || required("SUPABASE_URL").replace(/\/+$/, "") !== expectedUrl) {
    throw new Error("Refusing verification against a different backend");
  }
  const headers = new Headers({ apikey: required(privileged ? "SUPABASE_SERVICE_ROLE_KEY" : "SUPABASE_PUBLISHABLE_KEY") });
  if (!privileged) headers.set("Authorization", `Bearer ${required("ROBUSTA_STAGING_ACCESS_TOKEN")}`);
  const response = await fetch(`${expectedUrl}/rest/v1/${path}`, { headers });
  if (!response.ok) throw new Error(`Verification read failed: HTTP ${response.status}`);
  return await response.json() as T[];
}

describe.skipIf(!enabled)("isolated staging database blockers", () => {
  it("registration creates exactly one active profile with consent", async () => {
    const data = await rows<{ active: boolean; consent_at: string | null }>(`profiles?select=active,consent_at&id=eq.${required("ROBUSTA_STAGING_USER_ID")}`);
    expect(data).toHaveLength(1);
    expect(data[0]?.active).toBe(true);
    expect(typeof data[0]?.consent_at).toBe("string");
  });

  it("registration assigns customer only, never a privileged role", async () => {
    const data = await rows<{ role: string }>(`user_roles?select=role&user_id=eq.${required("ROBUSTA_STAGING_USER_ID")}`);
    expect(data.map((row) => row.role)).toEqual(["customer"]);
  });

  it("registration creates exactly one zero-balance loyalty card", async () => {
    const data = await rows<Record<string, number>>(`loyalty_cards?select=points,points_earned,points_spent,purchase_total,visits,stamps&customer_id=eq.${required("ROBUSTA_STAGING_USER_ID")}`);
    expect(data).toEqual([{ points: 0, points_earned: 0, points_spent: 0, purchase_total: 0, visits: 0, stamps: 0 }]);
  });

  it("settings retains the existing default limit of three", async () => {
    const data = await rows<{ id: number; daily_stamp_limit: number }>("settings?select=id,daily_stamp_limit", true);
    expect(data).toEqual([{ id: 1, daily_stamp_limit: 3 }]);
  });

  it("contains exactly the three usable synthetic reward types", async () => {
    const data = await rows<{ id: string; kind: string; points_cost: number; discount_value: number | null; validity_days: number; active: boolean }>("rewards?select=id,kind,points_cost,discount_value,validity_days,active&id=in.(53544700-0000-4000-8000-000000000001,53544700-0000-4000-8000-000000000002,53544700-0000-4000-8000-000000000003)&order=id");
    expect(data).toEqual([
      { id: "53544700-0000-4000-8000-000000000001", kind: "free_product", points_cost: 50, discount_value: null, validity_days: 30, active: true },
      { id: "53544700-0000-4000-8000-000000000002", kind: "percentage", points_cost: 75, discount_value: 10, validity_days: 30, active: true },
      { id: "53544700-0000-4000-8000-000000000003", kind: "fixed", points_cost: 100, discount_value: 10, validity_days: 30, active: true },
    ]);
  });
});