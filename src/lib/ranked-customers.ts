import { supabase } from "@/integrations/supabase/client";
import { splitPage } from "@/lib/paged-records";
import type { SegmentSort } from "@/lib/segments";

export type RankedCustomer = { id: string; full_name: string; phone: string | null; points: number; visits14: number; visits30: number; points30: number; last_visit: string | null; purchase_total: number; spend30: number; created_at: string; sort_score: number };
export async function fetchRankedCustomers(sort: SegmentSort, query: string, cursor?: RankedCustomer) {
  const { data, error } = await supabase.rpc("admin_ranked_customers", {
    _sort: sort, _q: query.trim(),
    ...(cursor ? { _before_score: cursor.sort_score, _before_created: cursor.created_at, _before_id: cursor.id } : {}),
  });
  if (error) throw error;
  return splitPage((data ?? []) as RankedCustomer[], 15);
}