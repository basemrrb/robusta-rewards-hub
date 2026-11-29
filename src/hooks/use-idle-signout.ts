import { useEffect, useRef } from "react";

export const CASHIER_IDLE_MS = 2 * 60 * 60 * 1000;

// Convenience lock for unattended tills, not a substitute for database authorization.
export function useIdleSignOut(onSignOut: () => void) {
  const callback = useRef(onSignOut);
  callback.current = onSignOut;
  useEffect(() => {
    let lastActivity = Date.now();
    let expired = false;
    const check = () => {
      if (!expired && Date.now() - lastActivity >= CASHIER_IDLE_MS) {
        expired = true;
        callback.current();
      }
    };
    const activity = () => { check(); if (!expired) lastActivity = Date.now(); };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    events.forEach((event) => window.addEventListener(event, activity, { passive: true }));
    document.addEventListener("visibilitychange", check);
    const interval = window.setInterval(check, 30_000);
    return () => {
      window.clearInterval(interval);
      events.forEach((event) => window.removeEventListener(event, activity));
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
}