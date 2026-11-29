import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
const QrScanner = lazy(() => import("@/components/robusta/qr-scanner"));
import { LogOut, Search, Check, Gift, ScanLine, X, Receipt } from "lucide-react";
import { toast } from "sonner";
import { usePagedRecords } from "@/hooks/use-paged-records";
import { LoadMore } from "@/components/robusta/load-more";
import { Logo } from "@/components/robusta/brand";
import { formatPoints, parseAmount, toLatinDigits } from "@/lib/rewards";
import { PortalLogin } from "@/components/robusta/portal-login";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { arabicError, usernameToEmail } from "@/lib/auth-ids";
import { useIdleSignOut } from "@/hooks/use-idle-signout";

export const Route = createFileRoute("/staff-portal")({
  head: () => ({
    meta: [
      { title: "بوابة الموظفين — ROBUSTA" },
      { name: "description", content: "بوابة داخلية خاصة بموظفي روبوستا." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "بوابة الموظفين — ROBUSTA" },
      { property: "og:description", content: "بوابة داخلية خاصة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Staff,
});

type Cust = { customer_id: string; full_name: string; phone: string | null; points: number };
type Op = { id: string; paid_amount: number; points_earned: number; reference_number: string; created_at: string; profiles: { full_name: string } | null };
type Voucher = { id: string; status: string; reward_name: string; reward_description: string; customer_name: string; expires_at: string; redemption_code: string };
const ERR: Record<string, string> = {
  duplicate_purchase: "رقم الفاتورة مسجّل مسبقاً",
  invalid_purchase: "تحقق من المبلغ والخصم ورقم الفاتورة",
  request_conflict: "تعارض في الطلب، أعد المحاولة",
  voucher_not_found: "الكوبون غير موجود",
  voucher_expired: "انتهت صلاحية الكوبون",
  voucher_redeemed: "تم استخدام هذا الكوبون مسبقاً",
  voucher_cancelled: "الكوبون ملغى",
  customer_inactive: "حساب العميل غير فعّال",
  not_found: "لم يتم العثور على العميل",
  forbidden: "لا تملك صلاحية لهذه العملية",
};
const errMsg = (m?: string) => { for (const k of Object.keys(ERR)) if (m?.includes(k)) return ERR[k] ?? arabicError(m); return arabicError(m); };
const STATUS: Record<string, string> = { Active: "صالح", Redeemed: "مستخدم", Expired: "منتهي", Cancelled: "ملغى" };

function Staff() {
  const { session, roles, loading, signOut } = useSession();
  if (loading) return <main className="min-h-screen bg-background" />;
  const allowed = roles.includes("cashier") || roles.includes("admin");
  if (!session || !allowed) return (
    <PortalLogin title="بوابة الكاشير" subtitle="STAFF PORTAL" idLabel="اسم المستخدم" onSubmit={async (u, pw) => {
      if (session) await supabase.auth.signOut();
      const { data, error } = await supabase.auth.signInWithPassword({ email: usernameToEmail(u), password: pw });
      if (error) return arabicError(error.message);
      const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id);
      if (!r?.some((x) => x.role === "cashier" || x.role === "admin")) { await supabase.auth.signOut(); return "اسم المستخدم أو كلمة المرور غير صحيحة"; }
      return null;
    }} />
  );
  return <Desk userId={session.user.id} onSignOut={signOut} />;
}

function Desk({ userId, onSignOut }: { userId: string; onSignOut: () => void }) {
  useIdleSignOut(onSignOut);
  const lock = useRef(false);
  const [mode, setMode] = useState<"purchase" | "voucher">("purchase");
  const [q, setQ] = useState(""); const [cust, setCust] = useState<Cust | null>(null);
  const [matches, setMatches] = useState<Cust[]>([]);
  const [invoice, setInvoice] = useState(""); const [discount, setDiscount] = useState(""); const [ref, setRef] = useState("");
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [done, setDone] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const [voucher, setVoucher] = useState<Voucher | null>(null); const [code, setCode] = useState("");
  const [me, setMe] = useState("");
  const [scan, setScan] = useState(false);
  const operations = usePagedRecords<Op>({ table: "purchase_transactions", projection: "id, paid_amount, points_earned, reference_number, created_at, profiles!purchase_transactions_customer_id_fkey(full_name)", filterColumn: "cashier_id", filterValue: userId, size: 10 });
  const ops = operations.rows;
  const loadOps = operations.reload;
  useEffect(() => { supabase.from("profiles").select("full_name").eq("id", userId).single().then(({ data }) => setMe(data?.full_name ?? "")); }, [userId]);

  const guard = async (fn: () => Promise<void>) => {
    if (lock.current) return; lock.current = true; setBusy(true);
    try { await fn(); } catch { toast.error("تعذّر إتمام العملية، حاول مرة أخرى"); }
    finally { lock.current = false; setBusy(false); }
  };
  const reset = () => { setCust(null); setMatches([]); setDone(null); setQ(""); setInvoice(""); setDiscount(""); setRef(""); setRequestId(crypto.randomUUID()); setVoucher(null); setCode(""); };
  const lookup = (val: string) => guard(async () => {
    setDone(null); setMatches([]); setCust(null);
    const { data, error } = await supabase.rpc("search_points_customers", { _q: toLatinDigits(val).trim() });
    if (error) { toast.error(errMsg(error.message)); return; }
    if (!data?.length) { toast.error("لم يتم العثور على العميل"); return; }
    if (data.length === 1) setCust(data[0] as Cust); else setMatches(data as Cust[]);
  });
  const checkVoucher = (val: string) => guard(async () => {
    setVoucher(null); setDone(null);
    const { data, error } = await supabase.rpc("verify_voucher", { _code: toLatinDigits(val).trim() });
    if (error) { toast.error(errMsg(error.message)); return; }
    setVoucher(data as unknown as Voucher);
  });
  const inv = parseAmount(invoice); const disc = discount.trim() ? parseAmount(discount) : 0;
  const paid = inv !== null && disc !== null && disc <= inv ? inv - disc : null;
  const purchase = (e: React.FormEvent) => { e.preventDefault(); void guard(async () => {
    if (!cust || inv === null || disc === null || paid === null || !ref.trim()) { toast.error("تحقق من المبلغ والخصم ورقم الفاتورة"); return; }
    const { data, error } = await supabase.rpc("record_purchase", { _customer: cust.customer_id, _invoice: inv, _discount: disc, _reference: toLatinDigits(ref).trim(), _request: requestId });
    if (error) { toast.error(errMsg(error.message)); return; }
    const r = data as unknown as { points: number; earned: number };
    setCust({ ...cust, points: Number(r.points) });
    setDone(`تمت إضافة ${formatPoints(Number(r.earned))} نقطة`);
    void loadOps();
  }); };
  const consume = () => guard(async () => {
    if (!voucher) return;
    const { error } = await supabase.rpc("consume_voucher", { _voucher: voucher.id });
    if (error) { toast.error(errMsg(error.message)); return; }
    setVoucher({ ...voucher, status: "Redeemed" }); setDone("تم تطبيق المكافأة بنجاح");
  });
  const field = "w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary";
  return (
    <main className="min-h-screen overflow-x-hidden bg-background px-4 py-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-3"><Logo className="w-20 shrink-0" /><div className="min-w-0 truncate"><p className="text-xs text-muted-foreground">الكاشير</p><p>{me}</p></div></div>
          <button onClick={onSignOut} className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground"><LogOut className="h-4 w-4" />خروج</button>
        </header>
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border p-1">
          {([["purchase", "تسجيل مشتريات", Receipt], ["voucher", "صرف كوبون", Gift]] as const).map(([id, label, Icon]) => (
            <button key={id} onClick={() => { setMode(id); reset(); }} className={`flex items-center justify-center gap-2 rounded-xl py-3 ${mode === id ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}><Icon className="h-4 w-4" />{label}</button>
          ))}
        </div>
        {mode === "purchase" ? (<>
          {!cust && <>
            <form onSubmit={(e) => { e.preventDefault(); void lookup(q); }} className="card-sheen flex gap-2 rounded-3xl border border-primary/40 p-3">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="رقم الجوال أو رمز العميل" dir="auto" required className="min-w-0 flex-1 rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary" />
              <button disabled={busy} className="flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 text-primary-foreground"><Search className="h-4 w-4" />بحث</button>
            </form>
            <button type="button" onClick={() => setScan(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-primary py-4 text-primary"><ScanLine className="h-5 w-5" />مسح رمز العميل</button>
          </>}
          {matches.length > 0 && (
            <ul className="rise divide-y divide-border rounded-2xl border border-border bg-card">
              <li className="px-4 py-2 text-xs text-muted-foreground">اختر العميل</li>
              {matches.map((m) => (
                <li key={m.customer_id}><button type="button" onClick={() => { setCust(m); setMatches([]); }} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-start">
                  <span className="truncate">{m.full_name || "—"}</span><span className="shrink-0 text-sm text-muted-foreground" dir="ltr">+{m.phone}</span>
                </button></li>
              ))}
            </ul>
          )}
          {cust && (
            <div className="rise space-y-4">
              <div className="card-sheen rounded-3xl border border-primary/40 p-5 text-center">
                <p className="text-lg">{cust.full_name || "—"}</p>
                <p className="mt-2 text-4xl text-primary">{formatPoints(Number(cust.points))}</p>
                <p className="text-xs text-muted-foreground">نقطة متاحة</p>
              </div>
              {done ? <div className="flex items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-primary-foreground"><Check />{done}</div> : (
                <form onSubmit={purchase} className="space-y-3 rounded-3xl border border-border bg-card p-5">
                  <label className="block text-sm">قيمة الفاتورة<input value={invoice} onChange={(e) => setInvoice(e.target.value)} inputMode="decimal" dir="ltr" required className={`mt-1 ${field}`} /></label>
                  <label className="block text-sm">الخصم (اختياري)<input value={discount} onChange={(e) => setDiscount(e.target.value)} inputMode="decimal" dir="ltr" className={`mt-1 ${field}`} /></label>
                  <label className="block text-sm">رقم الفاتورة<input value={ref} onChange={(e) => setRef(e.target.value)} dir="ltr" required maxLength={100} className={`mt-1 ${field}`} /></label>
                  <p className="text-center text-sm text-muted-foreground">{paid !== null ? <>المبلغ المدفوع {formatPoints(paid)} — يكسب العميل <span className="text-primary">{formatPoints(paid)}</span> نقطة</> : "أدخل مبلغاً صحيحاً"}</p>
                  <button disabled={busy || paid === null} className="w-full rounded-2xl bg-primary py-4 text-lg text-primary-foreground disabled:opacity-50">تسجيل الشراء</button>
                </form>
              )}
              <button onClick={reset} className="w-full py-3 text-sm text-muted-foreground">عميل جديد</button>
            </div>
          )}
        </>) : (<>
          {!voucher && <>
            <form onSubmit={(e) => { e.preventDefault(); void checkVoucher(code); }} className="card-sheen flex gap-2 rounded-3xl border border-primary/40 p-3">
              <input autoFocus value={code} onChange={(e) => setCode(e.target.value)} placeholder="رمز الكوبون" dir="ltr" required className="min-w-0 flex-1 rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary" />
              <button disabled={busy} className="flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 text-primary-foreground"><Search className="h-4 w-4" />تحقق</button>
            </form>
            <button type="button" onClick={() => setScan(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-primary py-4 text-primary"><ScanLine className="h-5 w-5" />مسح رمز الكوبون</button>
          </>}
          {voucher && (
            <div className="rise space-y-4">
              <div className="rounded-3xl border border-border bg-card p-5 space-y-2">
                <div className="flex items-center justify-between"><p className="text-lg">{voucher.reward_name}</p><span className={`rounded-full px-3 py-1 text-xs ${voucher.status === "Active" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{STATUS[voucher.status] ?? voucher.status}</span></div>
                {voucher.reward_description && <p className="text-sm text-muted-foreground">{voucher.reward_description}</p>}
                <p className="text-sm">العميل: {voucher.customer_name || "—"}</p>
                <p className="text-xs text-muted-foreground">صالح حتى {new Date(voucher.expires_at).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" })}</p>
              </div>
              {done ? <div className="flex items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-primary-foreground"><Check />{done}</div>
                : voucher.status === "Active" && <button disabled={busy} onClick={() => void consume()} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-5 text-lg text-primary-foreground"><Gift />تطبيق المكافأة</button>}
              <button onClick={reset} className="w-full py-3 text-sm text-muted-foreground">كوبون آخر</button>
            </div>
          )}
        </>)}
        {scan && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-background p-5">
            <p className="text-lg">{mode === "purchase" ? "وجّه الكاميرا نحو رمز العميل" : "وجّه الكاميرا نحو رمز الكوبون"}</p>
            <div className="aspect-square w-full max-w-sm overflow-hidden rounded-2xl border border-primary/40">
              <ClientOnly fallback={null}><Suspense fallback={<p className="text-center text-muted-foreground">جارٍ تشغيل الكاميرا…</p>}>
                <QrScanner onResult={(v) => { setScan(false); if (mode === "purchase") { setQ(v); void lookup(v); } else { setCode(v); void checkVoucher(v); } }} />
              </Suspense></ClientOnly>
            </div>
            <button onClick={() => setScan(false)} className="flex items-center gap-2 rounded-full border border-border px-5 py-2 text-muted-foreground"><X className="h-4 w-4" />إغلاق</button>
          </div>
        )}
        <section className="rounded-3xl border border-border bg-card p-5">
          <h2 className="text-lg">آخر عملياتي</h2>
          {ops.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">لا توجد عمليات بعد.</p> : (
            <ul className="mt-3 divide-y divide-border text-sm">
              {ops.map((o) => <li key={o.id} className="flex justify-between gap-3 py-3"><span className="truncate">{o.profiles?.full_name} — +{formatPoints(Number(o.points_earned))} نقطة</span><span className="shrink-0 text-muted-foreground">{new Date(o.created_at).toLocaleTimeString("ar", { timeStyle: "short" })}</span></li>)}
            </ul>
          )}
          <LoadMore {...operations} />
        </section>
      </div>
    </main>
  );
}
