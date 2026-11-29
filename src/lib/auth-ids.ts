// Phone numbers and staff usernames map to internal sign-in addresses.
export function normalizePhone(raw: string): string {
  const d = raw.replace(/\D/g, "");
  return d.startsWith("00") ? d.slice(2) : d;
}
export function isValidPhone(raw: string): boolean {
  const d = normalizePhone(raw);
  return d.length >= 8 && d.length <= 15;
}
export const COUNTRY_CODES = ["970", "972"] as const;
/** Joins a country code and a local number (leading 0 dropped) into international digits. */
export function internationalPhone(code: string, local: string): string {
  return code + normalizePhone(local).replace(/^0+/, "");
}
export const phoneToEmail = (raw: string) => `p${normalizePhone(raw)}@customers.robusta.app`;
export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
}
export const usernameToEmail = (raw: string) => `${normalizeUsername(raw)}@staff.robusta.app`;

const errs: Record<string, string> = {
  daily_limit: "وصل العميل للحد اليومي من الأختام",
  reward_pending: "لدى العميل مكافأة جاهزة — استبدلها أولاً",
  not_ready: "لم تكتمل الأختام الستة بعد",
  forbidden: "غير مصرّح لك",
  consent_required: "يجب الموافقة على سياسة الخصوصية وتلقي الرسائل",
  "Database error saving new user": "تعذّر إنشاء الحساب، حاول مرة أخرى",
  not_found: "العميل غير موجود",
  "Invalid login credentials": "بيانات الدخول غير صحيحة",
  "User already registered": "هذا الرقم مسجّل مسبقاً",
  "weak and easy to guess": "كلمة المرور ضعيفة ومعروفة — اختر كلمة أخرى",
};
export function arabicError(msg?: string): string {
  if (!msg) return "حدث خطأ غير متوقع";
  for (const k of Object.keys(errs)) if (msg.includes(k)) return errs[k] ?? msg;
  return msg;
}

export const PASSWORD_RULE = "كلمة المرور يجب أن تكون 8 خانات على الأقل وتحتوي على أحرف وأرقام";
export function isStrongPassword(pw: string): boolean {
  return pw.length >= 8 && /\p{L}/u.test(pw) && /\d/.test(pw);
}
