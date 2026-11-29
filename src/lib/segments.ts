export const SEGMENT_SORTS = [
  { id: "recent", label: "الأحدث تسجيلاً" },
  { id: "visits14", label: "الأكثر زيارة (14 يوماً)" },
  { id: "visits30", label: "الأكثر زيارة (30 يوماً)" },
  { id: "points30", label: "الأكثر نقاطاً (30 يوماً)" },
  { id: "spending", label: "الأعلى إنفاقاً (الإجمالي)" },
  { id: "spend30", label: "الأعلى إنفاقاً (30 يوماً)" },
  { id: "balance", label: "الأعلى رصيد نقاط" },
  { id: "inactive", label: "لا يزورون (30 يوماً)" },
] as const;
export type SegmentSort = (typeof SEGMENT_SORTS)[number]["id"];

export const AUDIENCES = [
  { id: "all", label: "كل الزبائن" },
  { id: "active14", label: "زاروا خلال 14 يوماً" },
  { id: "active30", label: "زاروا خلال 30 يوماً" },
  { id: "points30", label: "كسبوا نقاطاً خلال 30 يوماً" },
  { id: "inactive30", label: "لم يزوروا منذ 30 يوماً" },
] as const;
export type Audience = (typeof AUDIENCES)[number]["id"];
