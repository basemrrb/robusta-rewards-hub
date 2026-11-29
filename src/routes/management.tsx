import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { BarChart3, Users, UserCog, ScrollText, LogOut, MessageCircle, ChevronDown, Loader2, Gift } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/robusta/brand";
import { PortalLogin } from "@/components/robusta/portal-login";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { arabicError } from "@/lib/auth-ids";
import { createCashier, listCashiers, setCashierActive } from "@/lib/staff.functions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SEGMENT_SORTS, AUDIENCES, type SegmentSort, type Audience } from "@/lib/segments";
import { fetchRankedCustomers, type RankedCustomer } from "@/lib/ranked-customers";
import { usePagedRecords } from "@/hooks/use-paged-records";
import { LoadMore } from "@/components/robusta/load-more";
import { PasswordInput } from "@/components/robusta/password-input";
import { formatPoints } from "@/lib/rewards";
import { RewardsManager } from "@/components/robusta/rewards-manager";

export const Route = createFileRoute("/management")({
  head: () => ({
    meta: [
      { title: "الإدارة — ROBUSTA" },
      { name: "description", content: "لوحة إدارة خاصة." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "الإدارة — ROBUSTA" },
      { property: "og:description", content: "لوحة إدارة خاصة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

const tabs = [
  { id: "overview", label: "نظرة عامة", icon: BarChart3 },
  { id: "customers", label: "العملاء", icon: Users },
  { id: "rewards", label: "المكافآت", icon: Gift },
  { id: "cashiers", label: "الكاشير", icon: UserCog },
  { id: "whatsapp", label: "حملات واتساب", icon: MessageCircle },
  { id: "audit", label: "سجل التدقيق", icon: ScrollText },
] as const;

const input = "w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary";

function Admin() {
  const { session, roles, loading, signOut } = useSession();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("overview");
  if (loading) return <main className="min-h-screen bg-background" />;

  if (!session || !roles.includes("admin")) {
    return (
      <PortalLogin title="لوحة الإدارة" subtitle="MANAGEMENT" idLabel="البريد الإلكتروني" idType="email"
        onSubmit={async (email, pw) => {
          if (session) await supabase.auth.signOut();
          const res = await supabase.auth.signInWithPassword({ email, password: pw });
          if (res.error) return arabicError(res.error.message);
          if (!res.data.user) return "تعذّر تسجيل الدخول";
          const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", res.data.user.id);
          if (!r?.some((x) => x.role === "admin")) { await supabase.auth.signOut(); return "البريد أو كلمة المرور غير صحيحة"; }
          return null;
        }}
      />
    );
  }
  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <aside className="border-b border-sidebar-border bg-sidebar p-4 md:w-64 md:border-b-0 md:border-e">
        <Logo className="hidden w-32 md:block" />
        <nav className="flex gap-1 overflow-x-auto md:mt-8 md:flex-col">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={cn("flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm transition",
              tab === t.id ? "bg-sidebar-accent text-primary" : "text-muted-foreground hover:text-foreground")}>
              <t.icon className="h-4 w-4" />{t.label}
            </button>
          ))}
          <button onClick={signOut} className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted-foreground md:mt-6"><LogOut className="h-4 w-4" />خروج</button>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 space-y-6 p-5 md:p-10">
        <h1 className="text-3xl">{tabs.find((t) => t.id === tab)?.label}</h1>
        {tab === "overview" && <Overview />}
        {tab === "customers" && <Customers />}
        {tab === "rewards" && <RewardsManager />}
        {tab === "cashiers" && <Cashiers />}
        {tab === "whatsapp" && <WhatsappTab />}
        {tab === "audit" && <Audit />}
      </main>
    </div>
  );
}

type Stats = { customers: number; active30: number; new7: number };
type PStats = { earned: number; spent: number; rewards: number; active: number; used: number; expired: number };
function Overview() {
  const [s, setS] = useState<Stats | null>(null);
  const [p, setP] = useState<PStats | null>(null);
  useEffect(() => {
    supabase.rpc("admin_stats").then(({ data, error }) => { if (error) toast.error(arabicError(error.message)); else setS(data as unknown as Stats); });
    supabase.rpc("admin_points_stats").then(({ data, error }) => { if (error) toast.error(arabicError(error.message)); else setP(data as unknown as PStats); });
  }, []);
  const cards: [string, string | null][] = [
    ["إجمالي العملاء", s ? String(s.customers) : null], ["نشطون (30 يوماً)", s ? String(s.active30) : null], ["تسجيلات (7 أيام)", s ? String(s.new7) : null],
    ["النقاط الممنوحة", p ? formatPoints(Number(p.earned)) : null], ["النقاط المستبدلة", p ? formatPoints(Number(p.spent)) : null], ["كوبونات صادرة", p ? String(p.rewards) : null],
    ["كوبونات صالحة", p ? String(p.active) : null], ["كوبونات مستخدمة", p ? String(p.used) : null], ["كوبونات منتهية", p ? String(p.expired) : null],
  ];
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {cards.map(([l, v]) => (
        <div key={l} className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">{l}</p>
          <p className="mt-2 font-display text-3xl text-primary">{v ?? "—"}</p>
        </div>
      ))}
    </div>
  );
}

function Customers() {
  const [rows, setRows] = useState<RankedCustomer[]>([]); const [q, setQ] = useState(""); const [sort, setSort] = useState<SegmentSort>("recent");
  const [hasMore, setHasMore] = useState(false); const [busy, setBusy] = useState(true);
  const version = useRef(0);
  const fetchPage = (cursor?: RankedCustomer) => fetchRankedCustomers(sort, q, cursor);
  useEffect(() => {
    const request = ++version.current; setBusy(true); setRows([]); setHasMore(false);
    const t = setTimeout(() => { void fetchPage().then((pg) => { if (request === version.current) { setRows(pg.rows); setHasMore(pg.hasMore); } })
      .catch((e) => toast.error(arabicError(e.message))).finally(() => { if (request === version.current) setBusy(false); }); }, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [q, sort]);
  const more = async () => { if (busy) return; setBusy(true); const request = version.current;
    try { const pg = await fetchPage(rows.at(-1)); if (request === version.current) { setRows((c) => [...c, ...pg.rows]); setHasMore(pg.hasMore); } }
    catch (e) { toast.error(arabicError((e as Error).message)); } finally { if (request === version.current) setBusy(false); } };
  const date = (d: string | null) => d ? new Date(d).toLocaleDateString("ar") : "لا زيارات";
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input className={input} placeholder="ابحث بالاسم أو الجوال" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="فرز العملاء" value={sort} onChange={(e) => setSort(e.target.value as SegmentSort)} className={cn(input, "sm:w-64")}>
          {SEGMENT_SORTS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </div>
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card text-sm">
        {rows.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div><p>{c.full_name || "—"}</p><p className="text-xs text-muted-foreground" dir="ltr">{c.phone}</p></div>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span>زيارات 14ي: <b className="text-foreground">{c.visits14}</b></span>
              <span>زيارات 30ي: <b className="text-foreground">{c.visits30}</b></span>
              <span>نقاط 30ي: <b className="text-primary">{formatPoints(Number(c.points30))}</b></span>
              <span>الرصيد: <b className="text-foreground">{formatPoints(Number(c.points))}</b></span>
              <span>إجمالي المشتريات: <b className="text-foreground">{formatPoints(Number(c.purchase_total))} ₪</b></span>
              <span>مشتريات 30ي: <b className="text-foreground">{formatPoints(Number(c.spend30))} ₪</b></span>
              <span>آخر زيارة: {date(c.last_visit)}</span>
            </div>
          </li>
        ))}
        {!busy && rows.length === 0 && <li className="p-6 text-center text-muted-foreground">لا يوجد عملاء.</li>}
      </ul>
      {busy && <Loader2 className="mx-auto h-5 w-5 animate-spin text-primary" />}
      {hasMore && !busy && <Button variant="outline" className="w-full" onClick={() => void more()}><ChevronDown className="h-4 w-4" />تحميل المزيد</Button>}
    </div>
  );
}



type Cashier = { id: string; full_name: string; username: string | null; active: boolean };
function Cashiers() {
  const list = useServerFn(listCashiers); const create = useServerFn(createCashier); const toggle = useServerFn(setCashierActive);
  const [rows, setRows] = useState<Cashier[]>([]);
  const [f, setF] = useState({ fullName: "", username: "", password: "" }); const [busy, setBusy] = useState(false);
  const load = () => list().then((d) => setRows(d as Cashier[])).catch((e) => toast.error(arabicError(e.message)));
  useEffect(() => { load(); }, []);
  return (
    <div className="space-y-6">
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await create({ data: f }); toast.success("تم إنشاء حساب الكاشير"); setF({ fullName: "", username: "", password: "" }); load(); } catch (err) { toast.error(arabicError((err as Error).message)); } setBusy(false); }}
        className="grid gap-3 rounded-2xl border border-border bg-card p-5 md:grid-cols-4">
        <input className={input} placeholder="الاسم" value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} required />
        <input className={input} placeholder="اسم المستخدم" dir="ltr" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} required />
        <PasswordInput className={input} placeholder="كلمة المرور" minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        <button disabled={busy} className="rounded-xl bg-primary py-3 text-primary-foreground">إضافة كاشير</button>
      </form>
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {rows.map((c) => (
          <li key={c.id} className="flex items-center justify-between p-4">
            <div><p>{c.full_name}</p><p className="text-xs text-muted-foreground" dir="ltr">{c.username}</p></div>
            <button onClick={async () => { await toggle({ data: { id: c.id, active: !c.active } }); load(); }} className={cn("rounded-full border px-4 py-1 text-sm", c.active ? "border-primary text-primary" : "border-border text-muted-foreground")}>{c.active ? "فعّال — إيقاف" : "موقوف — تفعيل"}</button>
          </li>
        ))}
        {rows.length === 0 && <li className="p-6 text-center text-muted-foreground">لا يوجد كاشير بعد.</li>}
      </ul>
    </div>
  );
}

function WhatsappTab() {
  const [audience, setAudience] = useState<Audience>("all");
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [msg, setMsg] = useState("");
  const [personal, setPersonal] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    setEnabled(localStorage.getItem("robusta-wa-enabled") === "1");
    supabase.rpc("admin_segment_counts").then(({ data }) => { const c = data as Record<string, number> | null; setCounts(c); setCount(c ? Number(c["all"]) : 0); });
  }, []);
  const toggle = () => { const v = !enabled; setEnabled(v); localStorage.setItem("robusta-wa-enabled", v ? "1" : "0"); };
  const preview = (personal ? "أهلاً أحمد ☕، " : "") + (msg || "اكتب نص العرض هنا...");
  return (
    <div className="grid max-w-4xl gap-5 lg:grid-cols-2">
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm">تشغيل الإرسال عبر واتساب</span>
          <button type="button" role="switch" aria-checked={enabled} onClick={toggle} className={cn("h-7 w-12 rounded-full p-1 transition", enabled ? "bg-primary" : "bg-muted")}>
            <span className={cn("block h-5 w-5 rounded-full bg-background transition", enabled ? "-translate-x-5" : "")} />
          </button>
        </div>
        <p className={cn("rounded-xl px-3 py-2 text-xs", enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
          {enabled ? "مفعّل — في انتظار ربط رقم واتساب الكافيه. لن تُرسل أي رسالة قبل الربط." : "الإرسال متوقف."}
        </p>
        <label className="block text-sm text-muted-foreground">الفئة المستهدفة
          <select value={audience} onChange={(e) => setAudience(e.target.value as Audience)} className={cn(input, "mt-1.5")}>
            {AUDIENCES.map((a) => <option key={a.id} value={a.id}>{a.label} ({counts ? counts[a.id] ?? 0 : "—"})</option>)}
          </select>
        </label>
        <p className="text-sm text-muted-foreground">سيستلم الرسالة: <span className="text-foreground">{counts ? counts[audience] ?? 0 : count ?? "—"}</span> زبون موافق على الرسائل{counts && counts["no_consent"] ? ` (يُستثنى ${counts["no_consent"]} زبون لم يوافق)` : ""}</p>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={5} maxLength={1000} placeholder="مثلاً: خصم 20% اليوم على جميع مشروبات القهوة" className={input} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={personal} onChange={(e) => setPersonal(e.target.checked)} /> إضافة اسم الزبون في بداية الرسالة</label>
        <p className="text-xs text-muted-foreground">الرسائل تُرسل واحدة تلو الأخرى بفاصل 10–15 ثانية لحماية رقمك من الحظر.</p>
        <button disabled className="w-full rounded-xl bg-primary py-3 text-primary-foreground disabled:opacity-50">
          {enabled ? "في انتظار الربط..." : "فعّل الإرسال أولاً"}
        </button>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        <p className="mb-3 text-sm text-muted-foreground">معاينة الرسالة</p>
        <div className="max-w-xs whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-secondary p-3 text-sm">{preview}</div>
      </div>
    </div>
  );
}


const actionLabels: Record<string, string> = { stamp_added: "إضافة ختم", reward_redeemed: "صرف مكافأة", reward_saved: "حفظ مكافأة", voucher_refunded: "استرداد نقاط كوبون منتهي", voucher_issued: "إصدار كوبون", voucher_used: "صرف كوبون", purchase_recorded: "تسجيل شراء", cashier_created: "إنشاء كاشير", cashier_disabled: "إيقاف كاشير", cashier_enabled: "تفعيل كاشير", daily_limit_changed: "تغيير الحد اليومي", admin_claimed: "إنشاء حساب المالك" };
function Audit() {
  const page = usePagedRecords<{ id: string; action: string; actor_id: string | null; target_id: string | null; created_at: string }>({ table: "audit_log", projection: "id, action, actor_id, target_id, created_at", size: 20 });
  const rows = page.rows;
  const [names, setNames] = useState<Record<string, string>>({});
  useEffect(() => {
    let active = true;
    const ids = [...new Set(rows.flatMap((r) => [r.actor_id, r.target_id]).filter((id): id is string => id !== null))];
    if (ids.length) void supabase.from("profiles").select("id, full_name").in("id", ids).then(({ data }) => { if (active) setNames(Object.fromEntries((data ?? []).map((x) => [x.id, x.full_name]))); });
    return () => { active = false; };
  }, [rows]);
  return (
    <div><ul className="divide-y divide-border rounded-2xl border border-border bg-card text-sm">
      {rows.map((r) => (
        <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
          <span><span className="text-primary">{actionLabels[r.action] ?? r.action}</span> — {names[r.actor_id ?? ""] ?? ""}{r.target_id && names[r.target_id] ? ` ← ${names[r.target_id]}` : ""}</span>
          <span className="text-muted-foreground">{new Date(r.created_at).toLocaleString("ar", { dateStyle: "short", timeStyle: "short" })}</span>
        </li>
      ))}
      {rows.length === 0 && <li className="p-6 text-center text-muted-foreground">لا توجد سجلات بعد.</li>}
    </ul><LoadMore {...page} /></div>
  );
}
