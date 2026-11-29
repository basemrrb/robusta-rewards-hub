import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type Role = "admin" | "cashier" | "customer";
export function useSession() {
  const [state, setState] = useState<{ session: Session | null; roles: Role[]; loading: boolean }>({ session: null, roles: [], loading: true });
  const { session, roles, loading } = state;
  useEffect(() => {
    let version = 0;
    let active = true;
    const load = async (s: Session | null) => {
      const request = ++version;
      setState((current) => ({ ...current, loading: true }));
      // Update session and roles together so pages never see a session with stale empty roles.
      const next = s ? ((await supabase.from("user_roles").select("role").eq("user_id", s.user.id)).data ?? []).map((r) => r.role as Role) : [];
      if (active && request === version) setState({ session: s, roles: next, loading: false });
    };
    const { data: sub } = supabase.auth.onAuthStateChange((ev, s) => {
      if (ev === "SIGNED_IN" || ev === "SIGNED_OUT" || ev === "USER_UPDATED" || ev === "INITIAL_SESSION") setTimeout(() => load(s), 0);
    });
    return () => { active = false; version++; sub.subscription.unsubscribe(); };
  }, []);
  const refreshRoles = async () => { if (session) { const { data } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id); setState((current) => current.session?.user.id === session.user.id ? { ...current, roles: (data ?? []).map((r) => r.role as Role) } : current); } };
  return { session, roles, loading, refreshRoles, signOut: () => supabase.auth.signOut() };
}
