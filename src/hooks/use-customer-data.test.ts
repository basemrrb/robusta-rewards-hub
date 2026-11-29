import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useCustomerData } from "./use-customer-data";

const mock = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn(), card: { points: 3, updated_at: "2026-11-18T00:00:00Z" } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mock.from, rpc: mock.rpc } }));
afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); });
it("polls only the card and reloads history only when the card changes", async () => {
  vi.useFakeTimers();
  mock.rpc.mockImplementation(() => ({ single: () => Promise.resolve({ data: { ...mock.card }, error: null }) }));
  mock.from.mockImplementation((table: string) => {
    const response = { data: table === "profiles" ? { full_name: "Test", qr_token: "token" } : table === "loyalty_cards" ? { ...mock.card } : [], error: null };
    const builder = { select: () => builder, eq: () => builder, filter: () => builder, order: () => builder, single: () => Promise.resolve(response), limit: () => Promise.resolve(response) };
    return builder;
  });
  const { result } = renderHook(() => useCustomerData("customer"));
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
  expect(result.current.points).toBe(3);
  await act(async () => vi.advanceTimersByTimeAsync(15_000));
  expect(mock.from.mock.calls.filter(([table]) => table === "profiles")).toHaveLength(1);
  const initialHistoryReads = mock.from.mock.calls.filter(([table]) => table === "points_transactions").length;
  expect(initialHistoryReads).toBe(2);
  await act(async () => vi.advanceTimersByTimeAsync(15_000));
  expect(mock.from.mock.calls.filter(([table]) => table === "points_transactions")).toHaveLength(initialHistoryReads);
  expect(mock.rpc).toHaveBeenCalledWith("customer_card_state");
  mock.card = { points: 4, updated_at: "2026-11-18T00:01:00Z" };
  await act(async () => vi.advanceTimersByTimeAsync(15_000));
  expect(result.current.points).toBe(4);
  expect(mock.from.mock.calls.filter(([table]) => table === "points_transactions")).toHaveLength(initialHistoryReads + 1);
});