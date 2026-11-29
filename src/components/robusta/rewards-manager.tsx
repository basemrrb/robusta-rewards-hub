import { useRef, useState } from "react";
import { Gift, Loader2, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { arabicError } from "@/lib/auth-ids";
import {
  EMPTY_REWARD, KIND_LABEL, REWARD_KINDS, formatPoints, rewardBenefit, rewardRpcArgs, rewardToggleArgs,
  validateRewardDraft, type Reward, type RewardDraft, type RewardKind,
} from "@/lib/rewards";
import { usePagedRecords } from "@/hooks/use-paged-records";
import { LoadMore } from "@/components/robusta/load-more";
import { cn } from "@/lib/utils";

const field = "w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary";
const caption = "block text-sm text-muted-foreground";

/** Owner-only rewards catalogue: create, edit, activate and deactivate. */
export function RewardsManager() {
  const page = usePagedRecords<Reward>({ table: "rewards", projection: "id, name, description, kind, points_cost, discount_value, validity_days, active, image_url, created_at, updated_at", size: 15 });
  const rows = page.rows;
  const busy = page.busy;
  const [draft, setDraft] = useState<RewardDraft>(EMPTY_REWARD);

  const [saving, setSaving] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);

  const load = page.reload;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validateRewardDraft(draft);
    if (problem) { toast.error(problem); return; }
    setSaving(true);
    const { error } = await supabase.rpc("save_reward", rewardRpcArgs(draft));
    setSaving(false);
    if (error) { toast.error(arabicError(error.message)); return; }
    toast.success(draft.id ? "تم تحديث المكافأة" : "تمت إضافة المكافأة");
    setDraft(EMPTY_REWARD);
    void load();
  };

  const edit = (r: Reward) => {
    setDraft({
      id: r.id, name: r.name, description: r.description, kind: r.kind,
      cost: String(r.points_cost), discount: r.discount_value === null ? "" : String(r.discount_value),
      days: String(r.validity_days), active: r.active,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleActive = async (r: Reward) => {
    const { error } = await supabase.rpc("save_reward", rewardToggleArgs(r));
    if (error) { toast.error(arabicError(error.message)); return; }
    toast.success(r.active ? "تم إيقاف المكافأة" : "تم تفعيل المكافأة");
    void load();
  };

  const set = (over: Partial<RewardDraft>) => setDraft((d) => ({ ...d, ...over }));

  return (
    <div className="space-y-6">
      <div ref={formRef} className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg">{draft.id ? "تعديل المكافأة" : "مكافأة جديدة"}</h2>
          {draft.id && (
            <button type="button" onClick={() => setDraft(EMPTY_REWARD)} className="rounded-full border border-border px-4 py-1 text-sm text-muted-foreground">
              إلغاء التعديل
            </button>
          )}
        </div>
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1.5 md:col-span-2">
            <span className={caption}>اسم المكافأة</span>
            <input className={field} value={draft.name} onChange={(e) => set({ name: e.target.value })} maxLength={120} placeholder="مثلاً: قهوة تركية مجانية" required />
          </label>
          <label className="space-y-1.5 md:col-span-2">
            <span className={caption}>الوصف (اختياري)</span>
            <textarea className={field} rows={2} value={draft.description} onChange={(e) => set({ description: e.target.value })} maxLength={2000} placeholder="تفاصيل يستفيد منها الزبون والكاشير" />
          </label>
          <label className="space-y-1.5">
            <span className={caption}>نوع المكافأة</span>
            <select className={field} value={draft.kind} onChange={(e) => set({ kind: e.target.value as RewardKind })} dir="rtl">
              {REWARD_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
            </select>
            <span className="block text-xs text-muted-foreground">{REWARD_KINDS.find((k) => k.id === draft.kind)?.note}</span>
          </label>
          <label className="space-y-1.5">
            <span className={caption}>تكلفة النقاط</span>
            <input className={field} value={draft.cost} onChange={(e) => set({ cost: e.target.value })} inputMode="decimal" placeholder="25" required />
          </label>
          {draft.kind !== "free_product" && (
            <label className="space-y-1.5">
              <span className={caption}>{draft.kind === "percentage" ? "نسبة الخصم %" : "قيمة الخصم بالشيكل"}</span>
              <input className={field} value={draft.discount} onChange={(e) => set({ discount: e.target.value })} inputMode="decimal" placeholder={draft.kind === "percentage" ? "15" : "5"} required />
            </label>
          )}
          <label className="space-y-1.5">
            <span className={caption}>صلاحية القسيمة (أيام)</span>
            <input className={field} value={draft.days} onChange={(e) => set({ days: e.target.value })} inputMode="numeric" placeholder="30" required />
          </label>
          <label className="flex items-center gap-3 self-end pb-2 text-sm">
            <input type="checkbox" checked={draft.active} onChange={(e) => set({ active: e.target.checked })} className="h-4 w-4 accent-primary" />
            مفعّلة — تظهر للزبائن
          </label>
          <div className="md:col-span-2">
            <button disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-primary-foreground disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {saving ? "جارٍ الحفظ…" : draft.id ? "حفظ التعديل" : "إضافة المكافأة"}
            </button>
          </div>
        </form>
      </div>

      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="flex items-center gap-2">
                <Gift className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{r.name}</span>
                <span className={cn("shrink-0 rounded-full border px-3 py-0.5 text-xs", r.active ? "border-primary text-primary" : "border-border text-muted-foreground")}>
                  {r.active ? "فعّالة" : "موقوفة"}
                </span>
              </p>
              {r.description && <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>}
              <p className="mt-1 text-xs text-muted-foreground">
                {formatPoints(r.points_cost)} نقطة · {rewardBenefit(r)} · صلاحيته {r.validity_days} يوم
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button onClick={() => edit(r)} className="flex items-center gap-2 rounded-full border border-border px-4 py-1 text-sm text-muted-foreground hover:text-foreground">
                <Pencil className="h-3.5 w-3.5" />تعديل
              </button>
              <button onClick={() => void toggleActive(r)} className={cn("rounded-full border px-4 py-1 text-sm", r.active ? "border-border text-muted-foreground" : "border-primary text-primary")}>
                {r.active ? "إيقاف" : "تفعيل"}
              </button>
            </div>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="p-6 text-center text-muted-foreground">
            {busy ? "جارٍ تحميل المكافآت…" : "لا توجد مكافآت بعد — أضف أول مكافأة من النموذج أعلاه."}
          </li>
        )}
      </ul>
      <LoadMore {...page} />
      <p className="text-xs text-muted-foreground">{KIND_LABEL.free_product} تُسلَّم كما هي، أما الخصم والنسبة فيُطبَّقان على الفاتورة عند استخدام القسيمة.</p>
    </div>
  );
}
