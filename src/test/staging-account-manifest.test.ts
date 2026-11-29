import { describe, expect, it } from "vitest";
import { accountManifest, assertStaging, STAGING_ID, STAGING_URL } from "../../scripts/staging-account-manifest.mjs";

describe("approved staging account boundaries", () => {
  it("prepares exactly 100 customer identities", () => {
    expect(accountManifest().filter((row: { role: string }) => row.role === "customer")).toHaveLength(100);
  });
  it("prepares exactly 10 cashier identities", () => {
    expect(accountManifest().filter((row: { role: string }) => row.role === "cashier")).toHaveLength(10);
  });
  it("prepares exactly 2 admin identities", () => {
    expect(accountManifest().filter((row: { role: string }) => row.role === "admin")).toHaveLength(2);
  });
  it("rejects any backend other than verified staging", () => {
    expect(() => assertStaging("another-project", STAGING_URL)).toThrow();
    expect(() => assertStaging(STAGING_ID, "https://example.invalid")).toThrow();
    expect(() => assertStaging(STAGING_ID, STAGING_URL)).not.toThrow();
  });
  it("has unique deterministic identities for duplicate-free reruns", () => {
    const manifest = accountManifest();
    expect(new Set(manifest.map((row: { email: string }) => row.email)).size).toBe(112);
    expect(accountManifest()).toEqual(manifest);
  });
});