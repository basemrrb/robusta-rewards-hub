import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useIdleSignOut } from "./use-idle-signout";

afterEach(() => { cleanup(); vi.useRealTimers(); });
it("signs an unattended cashier out after two hours, not before", () => {
  vi.useFakeTimers();
  const signOut = vi.fn();
  renderHook(() => useIdleSignOut(signOut));
  act(() => vi.advanceTimersByTime(2 * 60 * 60 * 1000 - 30_000));
  expect(signOut).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(30_000));
  expect(signOut).toHaveBeenCalledTimes(1);
});
it("extends the cashier session when there is actual activity", () => {
  vi.useFakeTimers();
  const signOut = vi.fn();
  renderHook(() => useIdleSignOut(signOut));
  act(() => vi.advanceTimersByTime(60 * 60 * 1000));
  act(() => window.dispatchEvent(new Event("pointerdown")));
  act(() => vi.advanceTimersByTime(60 * 60 * 1000));
  expect(signOut).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(60 * 60 * 1000));
  expect(signOut).toHaveBeenCalledTimes(1);
});