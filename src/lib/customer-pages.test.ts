import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchCustomerPage } from "./customer-pages";

const mock = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: mock }));
const rows = Array.from({ length: 16 }, (_, i) => ({ id: `customer-${i}`, full_name: `Customer ${i}`, phone: null, created_at: "2026-11-17T00:00:00Z", stamps: i % 6, total_redeemed: 0 }));
beforeEach(() => mock.rpc.mockReset());
describe("admin customer batches", () => {
  it("shows the first 15 and keeps a sixteenth row as a more-results signal", async () => {
    mock.rpc.mockResolvedValue({ data: rows, error: null });
    const result = await fetchCustomerPage("");
    expect(result.rows).toEqual(rows.slice(0, 15));
    expect(result.hasMore).toBe(true);
  });
  it("continues after the fifteenth customer without skipping the next result", async () => {
    mock.rpc.mockResolvedValueOnce({ data: rows, error: null }).mockResolvedValueOnce({ data: [rows[15]], error: null });
    const first = await fetchCustomerPage("");
    const next = await fetchCustomerPage("", first.rows.at(-1));
    expect(mock.rpc).toHaveBeenLastCalledWith("admin_customer_page", { _q: "", _before_created: "2026-11-17T00:00:00Z", _before_id: "customer-14" });
    expect([...first.rows, ...next.rows]).toEqual(rows);
    expect(next.hasMore).toBe(false);
  });
  it("searches at the database rather than only within loaded customers", async () => {
    mock.rpc.mockResolvedValue({ data: [rows[15]], error: null });
    const result = await fetchCustomerPage(" 0594699736 ");
    expect(mock.rpc).toHaveBeenCalledWith("admin_customer_page", { _q: "0594699736" });
    expect(result.rows[0]?.id).toBe("customer-15");
  });
});