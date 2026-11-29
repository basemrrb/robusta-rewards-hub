import { describe, expect, it } from "vitest";
import {
  EMPTY_REWARD, formatPoints, parseAmount, rewardBenefit, rewardPayload, rewardRpcArgs, rewardToggleArgs,
  validateRewardDraft, type Reward, type RewardDraft,
} from "./rewards";

const draft = (over: Partial<RewardDraft>): RewardDraft => ({ ...EMPTY_REWARD, ...over });
const valid = draft({ name: "قهوة مجانية", cost: "25", days: "30" });
const REWARD_ROW: Reward = {
  id: "r-1", name: "قهوة مجانية", description: "", kind: "free_product", points_cost: 25,
  discount_value: null, validity_days: 30, active: true, image_url: null,
  created_at: "2026-11-27T00:00:00Z", updated_at: "2026-11-27T00:00:00Z",
};

describe("reward rules", () => {
  it("accepts a free product with no discount at all", () => {
    expect(validateRewardDraft(valid)).toBeNull();
  });
  it("rejects a missing name, a zero cost and a zero validity", () => {
    expect(validateRewardDraft(draft({ ...valid, name: "   " }))).toBe("اسم المكافأة مطلوب");
    expect(validateRewardDraft(draft({ ...valid, cost: "0" }))).toBe("تكلفة النقاط يجب أن تكون أكبر من صفر");
    expect(validateRewardDraft(draft({ ...valid, days: "0" }))).toBe("مدة الصلاحية بين يوم واحد و3650 يوماً");
  });
  it("rejects a percentage above 100 but allows exactly 100", () => {
    const pct = draft({ name: "خصم", kind: "percentage", cost: "10", discount: "120", days: "7" });
    expect(validateRewardDraft(pct)).toBe("نسبة الخصم لا تتجاوز 100%");
    expect(validateRewardDraft(draft({ ...pct, discount: "100" }))).toBeNull();
  });
  it("rejects a fixed discount that is not a positive number", () => {
    expect(validateRewardDraft(draft({ name: "خصم", kind: "fixed", cost: "10", discount: "", days: "7" })))
      .toBe("قيمة الخصم يجب أن تكون أكبر من صفر");
  });
  it("keeps fractional point costs exact", () => {
    expect(parseAmount("12.50")).toBe(12.5);
    expect(validateRewardDraft(draft({ ...valid, cost: "12.50" }))).toBeNull();
    expect(rewardPayload(draft({ ...valid, cost: "12.50" }))._cost).toBe(12.5);
  });
  it("reads Arabic-Indic digits the same way as Latin ones", () => {
    expect(parseAmount("١٢.٥٠")).toBe(12.5);
    expect(validateRewardDraft(draft({ ...valid, cost: "٢٥" }))).toBeNull();
  });
  it("never sends a discount for a free product and sends it for the others", () => {
    expect(rewardPayload(draft({ ...valid, discount: "20" }))._discount).toBeNull();
    expect(rewardPayload(draft({ name: "خصم", kind: "fixed", cost: "10", discount: "5", days: "7" }))._discount).toBe(5);
  });
  it("sends the reward id when editing and null when creating", () => {
    expect(rewardPayload(valid)._id).toBeNull();
    expect(rewardPayload(draft({ ...valid, id: "r-1" }))._id).toBe("r-1");
  });
  it("keeps the null id and null discount through the typed rpc arguments", () => {
    const created = rewardRpcArgs(valid);
    expect(created._id).toBeNull();
    expect(created._discount).toBeNull();
    expect(rewardRpcArgs(draft({ name: "خصم", kind: "fixed", cost: "10", discount: "5", days: "7" }))._discount).toBe(5);
  });
  it("flips only the active flag when toggling a reward from the list", () => {
    const args = rewardToggleArgs({ ...REWARD_ROW, active: true });
    expect(args._active).toBe(false);
    expect(args._id).toBe("r-1");
    expect(args._cost).toBe(25);
    expect(args._discount).toBeNull();
    expect(args._days).toBe(30);
  });
  it("shows benefit and points the way the owner reads them", () => {
    expect(rewardBenefit({ kind: "percentage", discount_value: 15 })).toBe("خصم 15%");
    expect(rewardBenefit({ kind: "fixed", discount_value: 5 })).toBe("خصم 5 شيكل");
    expect(rewardBenefit({ kind: "free_product", discount_value: null })).toBe("منتج مجاني");
    expect(formatPoints(25)).toBe("25");
    expect(formatPoints(12.5)).toBe("12.50");
    expect(formatPoints(null)).toBe("—");
  });
});
