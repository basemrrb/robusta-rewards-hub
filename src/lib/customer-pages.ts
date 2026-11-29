import { supabase } from "@/integrations/supabase/client";

export const CUSTOMER_PAGE_SIZE = 15;
export type CustomerRow = { id: string; full_name: string; phone: string | null; created_at: string; stamps: number; total_redeemed: number };

export async function fetchCustomerPage(query: string, cursor?: CustomerRow) {
  const { data, error } = await supabase.rpc("admin_customer_page", {
    _q: query.trim(),
    ...(cursor ? { _before_created: cursor.created_at, _before_id: cursor.id } : {}),
  });
  if (error) throw error;
  const rows = data ?? [];
  return { rows: rows.slice(0, CUSTOMER_PAGE_SIZE), hasMore: rows.length > CUSTOMER_PAGE_SIZE };
}