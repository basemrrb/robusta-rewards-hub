import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Customer deletes their own data and account. Staff accounts are refused in SQL. */
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase.rpc("delete_my_customer_data");
    if (error) throw new Error(error.message.includes("staff") ? "لا يمكن حذف حسابات الموظفين من هنا" : "تعذّر حذف الحساب");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: e2 } = await supabaseAdmin.auth.admin.deleteUser(context.userId);
    if (e2) throw new Error("تعذّر حذف الحساب");
    return { ok: true };
  });
