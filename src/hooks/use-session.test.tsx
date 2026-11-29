import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Session } from "@supabase/supabase-js";
import { useSession } from "./use-session";

const mock = vi.hoisted(() => ({ listener: undefined as undefined | ((event: string, session: unknown) => void), eq: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: { onAuthStateChange: vi.fn((listener) => { mock.listener = listener; return { data: { subscription: { unsubscribe: vi.fn() } } }; }), signOut: vi.fn() },
  from: vi.fn(() => ({ select: vi.fn(() => ({ eq: mock.eq })) })),
} }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
const session = { user: { id: "customer-id" } } as Session;
const emit = async (event: string, value: Session | null) => {
  await act(async () => { mock.listener?.(event, value); await new Promise((resolve) => setTimeout(resolve, 5)); });
};

describe("session role resolution", () => {
  it("never exposes a signed-in customer with empty roles while their role is loading", async () => {
    let resolve: (value: { data: { role: string }[] }) => void = () => {};
    mock.eq.mockReturnValue(new Promise((done) => { resolve = done; }));
    const { result } = renderHook(() => useSession());
    await emit("INITIAL_SESSION", null);
    await emit("SIGNED_IN", session);
    expect(result.current.loading).toBe(true);
    expect(result.current.session).toBeNull();
    await act(async () => resolve({ data: [{ role: "customer" }] }));
    expect(result.current.session?.user.id).toBe("customer-id");
    expect(result.current.roles).toEqual(["customer"]);
    expect(result.current.loading).toBe(false);
  });
  it("does not restore a session when an older role request finishes after logout", async () => {
    let resolve: (value: { data: { role: string }[] }) => void = () => {};
    mock.eq.mockReturnValue(new Promise((done) => { resolve = done; }));
    const { result } = renderHook(() => useSession());
    await emit("SIGNED_IN", session);
    await emit("SIGNED_OUT", null);
    await act(async () => resolve({ data: [{ role: "customer" }] }));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.session).toBeNull();
    expect(result.current.roles).toEqual([]);
  });
});