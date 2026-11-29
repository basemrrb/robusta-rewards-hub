// Reward rules shared by the owner's rewards screen.
// The database function save_reward re-checks every rule; these mirror it so the
// owner sees the reason before the request is sent.

export type RewardKind = "free_product" | "percentage" | "fixed";

export type Reward = {
  id: string;
  name: string;
  description: string;
  kind: RewardKind;
  points_cost: number;
  discount_value: number | null;
  validity_days: number;
  active: boolean;
  image_url: string | null;
  created_at: string;
  updated_at: string;
};

export const REWARD_KINDS: { id: RewardKind; label: string; note: string }[] = [
  { id: "free_product", label: "منتج مجاني", note: "يُسلَّم المنتج كما هو" },
  { id: "percentage", label: "نسبة خصم", note: "خصم نسبة من الفاتورة" },
  { id: "fixed", label: "خصم ثابت", note: "خصم مبلغ ثابت" },
];

export const KIND_LABEL = Object.fromEntries(REWARD_KINDS.map((k) => [k.id, k.label])) as Record<RewardKind, string>;

export type RewardDraft = {
  id: string | null;
  name: string;
  description: string;
  kind: RewardKind;
  cost: string;
  discount: string;
  days: string;
  active: boolean;
};

export const EMPTY_REWARD: RewardDraft = {
  id: null, name: "", description: "", kind: "free_product", cost: "", discount: "", days: "30", active: true,
};

/** Latin digits from text that may contain Arabic-Indic ones. */
export function toLatinDigits(raw: string): string {
  return raw.replace(/[٠-٩۰-۹]/g, (d) => {
    const base = d.charCodeAt(0) >= 0x06f0 ? 0x06f0 : 0x0660;
    return String(d.charCodeAt(0) - base);
  });
}

/** Exact decimal from owner input, or null when it is not a plain positive-friendly number. */
export function parseAmount(raw: string): number | null {
  const text = toLatinDigits(raw).trim().replace("٫", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

/** Owner-facing reason the draft cannot be saved, or null when it is valid. */
export function validateRewardDraft(draft: RewardDraft): string | null {
  const name = draft.name.trim();
  if (!name) return "اسم المكافأة مطلوب";
  if (name.length > 120) return "اسم المكافأة طويل — 120 حرفاً كحد أقصى";
  if (draft.description.length > 2000) return "الوصف طويل — 2000 حرف كحد أقصى";
  const cost = parseAmount(draft.cost);
  if (cost === null) return "تكلفة النقاط غير صحيحة — اكتب رقماً مثل 25 أو 12.50";
  if (cost <= 0) return "تكلفة النقاط يجب أن تكون أكبر من صفر";
  const days = parseAmount(draft.days);
  if (days === null || !Number.isInteger(days)) return "مدة الصلاحية يجب أن تكون عدد أيام صحيح";
  if (days < 1 || days > 3650) return "مدة الصلاحية بين يوم واحد و3650 يوماً";
  if (draft.kind !== "free_product") {
    const discount = parseAmount(draft.discount);
    if (discount === null || discount <= 0) return draft.kind === "percentage" ? "نسبة الخصم يجب أن تكون أكبر من صفر" : "قيمة الخصم يجب أن تكون أكبر من صفر";
    if (draft.kind === "percentage" && discount > 100) return "نسبة الخصم لا تتجاوز 100%";
  }
  return null;
}

/** Arguments for the save_reward database function. */
export function rewardPayload(draft: RewardDraft) {
  const cost = parseAmount(draft.cost) ?? 0;
  const days = parseAmount(draft.days) ?? 0;
  const discount = draft.kind === "free_product" ? null : parseAmount(draft.discount);
  return {
    _id: draft.id,
    _name: draft.name.trim(),
    _description: draft.description.trim(),
    _kind: draft.kind,
    _cost: cost,
    _discount: discount,
    _days: days,
    _active: draft.active,
  };
}

/**
 * save_reward takes a null id when creating and a null discount for free products,
 * but the generated client types declare both as non-null. This keeps the cast in one place.
 */
export type SaveRewardArgs = {
  _id: string; _name: string; _description: string; _kind: string;
  _cost: number; _discount: number; _days: number; _active: boolean;
};

export function rewardRpcArgs(draft: RewardDraft): SaveRewardArgs {
  return rewardPayload(draft) as unknown as SaveRewardArgs;
}

/** Same reward with its active flag flipped, for the list's activate/deactivate button. */
export function rewardToggleArgs(reward: Reward): SaveRewardArgs {
  return {
    _id: reward.id, _name: reward.name, _description: reward.description, _kind: reward.kind,
    _cost: reward.points_cost, _discount: reward.discount_value, _days: reward.validity_days, _active: !reward.active,
  } as unknown as SaveRewardArgs;
}

/** Points or money with at most two decimals: 25 -> "25", 12.5 -> "12.50". */
export function formatPoints(value: number | string | null): string {
  if (value === null || value === "") return "—";
  const n = typeof value === "number" ? value : Number(toLatinDigits(String(value)).replace("٫", "."));
  if (!Number.isFinite(n)) return "—";
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

/** What the reward gives, in owner-facing words. */
export function rewardBenefit(reward: Pick<Reward, "kind" | "discount_value">): string {
  if (reward.kind === "percentage") return `خصم ${formatPoints(reward.discount_value)}%`;
  if (reward.kind === "fixed") return `خصم ${formatPoints(reward.discount_value)} شيكل`;
  return "منتج مجاني";
}
