import { supabase } from "@/integrations/supabase/client";

export type RecordCursor = { id: string; created_at: string };
export type RecordTable = "points_transactions" | "reward_redemptions" | "purchase_transactions" | "audit_log" | "rewards";
export type RecordQuery = { table: RecordTable; projection: string; size: number; filterColumn?: string; filterValue?: string | boolean; activeVouchers?: boolean };

export function splitPage<T>(rows: T[], size: number) {
  return { rows: rows.slice(0, size), hasMore: rows.length > size };
}

export async function fetchRecordPage<T extends RecordCursor>(options: RecordQuery, cursor?: RecordCursor) {
  let query = supabase.from(options.table).select(options.projection);
  if (options.filterColumn && options.filterValue !== undefined) query = query.eq(options.filterColumn, options.filterValue);
  if (options.activeVouchers) query = query.filter("status", "eq", "Active").filter("expires_at", "gt", new Date().toISOString());
  if (cursor) query = query.or(`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`);
  const { data, error } = await query.order("created_at", { ascending: false }).order("id", { ascending: false }).limit(options.size + 1);
  if (error) throw error;
  return splitPage((data ?? []) as unknown as T[], options.size);
}