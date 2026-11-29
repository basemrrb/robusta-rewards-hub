import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { usernameToEmail, normalizeUsername, isStrongPassword, PASSWORD_RULE } from "./auth-ids";

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (!data) throw new Error("forbidden");
}

export const listCashiers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data: roles } = await context.supabase.from("user_roles").select("user_id").eq("role", "cashier");
    const ids = (roles ?? []).map((r) => r.user_id);
    if (!ids.length) return [];
    const { data } = await context.supabase.from("profiles").select("id, full_name, username, active, created_at").in("id", ids).order("created_at");
    return data ?? [];
  });

export const createCashier = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { fullName: string; username: string; password: string }) => {
    const username = normalizeUsername(d.username);
    if (username.length < 3) throw new Error("اسم المستخدم قصير");
    if (!isStrongPassword(d.password ?? "")) throw new Error(PASSWORD_RULE);
    if (!d.fullName?.trim()) throw new Error("الاسم مطلوب");
    return { fullName: d.fullName.trim().slice(0, 80), username, password: d.password };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: usernameToEmail(data.username), password: data.password, email_confirm: true,
      user_metadata: { full_name: data.fullName },
    });
    if (error || !created.user) throw new Error(error?.message.includes("already") ? "اسم المستخدم مستخدم" : "تعذّر إنشاء الحساب");
    const id = created.user.id;
    await supabaseAdmin.from("profiles").update({ username: data.username }).eq("id", id);
    await supabaseAdmin.from("loyalty_cards").delete().eq("customer_id", id);
    await supabaseAdmin.from("user_roles").delete().eq("user_id", id).eq("role", "customer");
    await supabaseAdmin.from("user_roles").insert({ user_id: id, role: "cashier" });
    await supabaseAdmin.from("audit_log").insert({ actor_id: context.userId, action: "cashier_created", target_id: id, details: { username: data.username } });
    return { ok: true };
  });

export const setCashierActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; active: boolean }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: isCashier } = await supabaseAdmin.from("user_roles").select("id").eq("user_id", data.id).eq("role", "cashier").maybeSingle();
    if (!isCashier) throw new Error("forbidden");
    await supabaseAdmin.auth.admin.updateUserById(data.id, { ban_duration: data.active ? "none" : "876000h" });
    await supabaseAdmin.from("profiles").update({ active: data.active }).eq("id", data.id);
    await supabaseAdmin.from("audit_log").insert({ actor_id: context.userId, action: data.active ? "cashier_enabled" : "cashier_disabled", target_id: data.id });
    return { ok: true };
  });
