import { expect, it, vi } from "vitest";
import { fetchRankedCustomers } from "./ranked-customers";
const mock = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: mock }));
it("limits customer batches to 15 and continues using spending and stable tie breakers", async () => {
  const rows = Array.from({ length: 16 }, (_, n) => ({ id: String(n), full_name: "Test", phone: null, points: 20, visits14: 2, visits30: 3, points30: 30, last_visit: null, purchase_total: 200 - n, spend30: 30, created_at: "2026-11-29T00:00:00Z", sort_score: 200 - n }));
  mock.rpc.mockResolvedValue({ data: rows, error: null });
  const page = await fetchRankedCustomers("spending", "");
  expect(page.rows).toHaveLength(15);
  expect(page.hasMore).toBe(true);
  const last = page.rows.at(-1);
  expect(last?.sort_score).toBe(186);
  await fetchRankedCustomers("spending", "", last);
  expect(mock.rpc).toHaveBeenLastCalledWith("admin_ranked_customers", { _sort: "spending", _q: "", _before_score: 186, _before_created: "2026-11-29T00:00:00Z", _before_id: "14" });
});