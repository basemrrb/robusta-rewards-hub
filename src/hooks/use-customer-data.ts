import { useCallback, useEffect, useRef, useState } from "react";
import { usePagedRecords } from "@/hooks/use-paged-records";
import { supabase } from "@/integrations/supabase/client";

export type PointsMove = { id: string; transaction_type: string; points_amount: number; created_at: string };
export type CustomerVoucher = { id: string; reward_name: string; reward_description: string; redemption_code: string; qr_data: string; status: string; expires_at: string; created_at: string; refunded_at: string | null };
export type ActiveReward = { id: string; name: string; description: string; kind: string; points_cost: number; discount_value: number | null; validity_days: number; created_at: string };

export function useCustomerData(userId: string) {
  const [name, setName] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [points, setPoints] = useState(0);
  const [historyVersion, setHistoryVersion] = useState("");
  const movesPage = usePagedRecords<PointsMove>({ table: "points_transactions", projection: "id, transaction_type, points_amount, created_at", filterColumn: "customer_id", filterValue: userId, size: 20 }, historyVersion);
  const vouchersPage = usePagedRecords<CustomerVoucher>({ table: "reward_redemptions", projection: "id, reward_name, reward_description, redemption_code, qr_data, status, expires_at, created_at, refunded_at", filterColumn: "customer_id", filterValue: userId, size: 20 }, historyVersion);
  const livePage = usePagedRecords<CustomerVoucher>({ table: "reward_redemptions", projection: "id, reward_name, reward_description, redemption_code, qr_data, status, expires_at, created_at, refunded_at", filterColumn: "customer_id", filterValue: userId, size: 10, activeVouchers: true }, historyVersion);
  const rewardsPage = usePagedRecords<ActiveReward>({ table: "rewards", projection: "id, name, description, kind, points_cost, discount_value, validity_days, created_at", filterColumn: "active", filterValue: true, size: 15 });
  const refreshRef = useRef<(force?: boolean) => Promise<void>>(async () => {});
  useEffect(() => {
    let active = true;
    let pending = false;
    let lastUpdate: string | undefined;
    const refresh = async (force = false) => {
      if (pending || !active || (document.hidden && !force)) return;
      pending = true;
      try {
        const card = await supabase.rpc("customer_card_state").single();
        if (!active || !card.data) return;
        setPoints(Number(card.data.points));
        if (force || card.data.updated_at !== lastUpdate) { lastUpdate = card.data.updated_at; setHistoryVersion(force ? `${lastUpdate}:${Date.now()}` : lastUpdate); }
      } finally { pending = false; }
    };
    refreshRef.current = refresh;
    void supabase.from("profiles").select("full_name, qr_token").eq("id", userId).single().then(({ data }) => {
      if (active && data) { setName(data.full_name); setToken(data.qr_token); }
    });
    void refresh();
    const interval = window.setInterval(() => { void refresh(); }, 15_000);
    const visible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener("visibilitychange", visible);
    return () => { active = false; window.clearInterval(interval); document.removeEventListener("visibilitychange", visible); };
  }, [userId]);
  const reload = useCallback(() => refreshRef.current(true), []);
  return { name, token, points, moves: movesPage.rows, vouchers: vouchersPage.rows, rewards: rewardsPage.rows, liveVouchers: livePage.rows, movesPage, vouchersPage, livePage, rewardsPage, reload };
}
