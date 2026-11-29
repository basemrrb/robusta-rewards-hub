import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { History, Gift, Maximize2, X, LogOut, QrCode, Settings } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { PasswordInput } from "@/components/robusta/password-input";
import { deleteMyAccount } from "@/lib/account.functions";
import { toast } from "sonner";
import { formatPoints, rewardBenefit } from "@/lib/rewards";
import { LoadMore } from "@/components/robusta/load-more";
import { Logo } from "@/components/robusta/brand";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { useCustomerData, type ActiveReward } from "@/hooks/use-customer-data";
import { arabicError, isValidPhone, normalizePhone, phoneToEmail, isStrongPassword, PASSWORD_RULE, internationalPhone, COUNTRY_CODES } from "@/lib/auth-ids";

type Mode = "signup" | "login";
export const Route = createFileRoute("/customer")({
  validateSearch: (s: Record<string, unknown>): { mode: Mode | undefined } => {
    const m = s["mode"];
    return { mode: m === "signup" || m === "login" ? m : undefined };
  },
  head: () => ({
    meta: [
      { title: "بطاقتي — ROBUSTA" },
      { name: "description", content: "بطاقة الولاء الخاصة بك في روبوستا: نقاطك ومكافآتك ورمزك الشخصي." },
      { property: "og:title", content: "بطاقتي — ROBUSTA" },
      { property: "og:description", content: "تابع نقاطك ومكافآتك في روبوستا كافيه آند مور." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CustomerPage,
});

function CustomerPage() {
  const { mode } = Route.useSearch();
  const { session, roles, loading, signOut } = useSession();
  if (loading) return <main className="min-h-screen bg-background" />;
  if (!session) return <AuthForm initial={mode ?? "login"} />;
  if (!roles.includes("customer")) return <StaffOut />;
  return <Dashboard userId={session.user.id} onSignOut={signOut} />;
}

function StaffOut() {
  useEffect(() => { void supabase.auth.signOut(); }, []);
  return <main className="min-h-screen bg-background" />;
}

function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...rest } = props;
  return (
    <label className="block text-start">
      <span className="text-sm text-muted-foreground">{label}</span>
      <input {...rest} className="mt-1.5 w-full rounded-2xl border border-input bg-card/70 px-4 py-3.5 text-foreground outline-none focus:border-primary" />
    </label>
  );
}

function AuthForm({ initial }: { initial: Mode }) {
  const [mode, setMode] = useState<Mode>(initial);
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [cc, setCc] = useState<string>("970"); const [pw, setPw] = useState(""); const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null);
    if (!isValidPhone(phone)) return setErr("رقم الجوال غير صحيح");
    if (mode === "signup" && !isStrongPassword(pw)) return setErr(PASSWORD_RULE);
    if (mode === "signup" && !agree) return setErr("يجب الموافقة على سياسة الخصوصية وتلقي الرسائل لإنشاء الحساب");
    setBusy(true);
    const full = internationalPhone(cc, phone);
    const email = phoneToEmail(full);
    let { error } = mode === "signup"
      ? await supabase.auth.signUp({ email, password: pw, options: { data: { full_name: name.trim(), phone: full, consent: "true" } } })
      : await supabase.auth.signInWithPassword({ email, password: pw });
    // Accounts created before country codes were added used the raw local number.
    if (error && mode === "login") ({ error } = await supabase.auth.signInWithPassword({ email: phoneToEmail(phone), password: pw }));
    if (!error && mode === "login") {
      const { data: u } = await supabase.auth.getUser();
      const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.user?.id ?? "");
      if (!r?.some((x) => x.role === "customer")) { await supabase.auth.signOut(); setBusy(false); return setErr("رقم الجوال أو كلمة المرور غير صحيحة"); }
    }
    setBusy(false);
    if (error) setErr(mode === "login" ? "رقم الجوال أو كلمة المرور غير صحيحة" : arabicError(error.message));
  };
  return (
    <main className="ambient flex min-h-screen items-center justify-center px-6 py-10">
      <form className="rise w-full max-w-sm space-y-4" onSubmit={submit}>
        <div className="logo-frame mx-auto flex w-40 items-center justify-center p-5"><Logo className="w-full rounded-xl" /></div>
        <p className="eyebrow pt-4 text-center" dir="ltr">ROBUSTA MEMBERS CLUB</p>
        <h1 className="text-center text-2xl font-semibold">{mode === "signup" ? "إنشاء حساب جديد" : "تسجيل الدخول"}</h1>
        {mode === "signup" && <Field label="الاسم الكامل" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />}
        <div className="space-y-1">
          <span className="block text-sm text-muted-foreground">رقم الجوال (نفس رقمك على واتساب)</span>
          <div className="flex gap-2" dir="ltr">
            <select aria-label="مقدمة الدولة" value={cc} onChange={(e) => setCc(e.target.value)} className="rounded-2xl border border-input bg-card/70 px-3 py-3.5 text-foreground outline-none focus:border-primary">
              {COUNTRY_CODES.map((c) => <option key={c} value={c}>+{c}</option>)}
            </select>
            <input type="tel" inputMode="tel" placeholder="59xxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} required className="min-w-0 flex-1 rounded-2xl border border-input bg-card/70 px-4 py-3.5 text-foreground outline-none focus:border-primary" />
          </div>
          {mode === "signup" && <p className="text-xs text-muted-foreground">اكتب الرقم المفعّل عندك على واتساب لتصلك العروض والمكافآت.</p>}
        </div>
        <label className="block text-start"><span className="text-sm text-muted-foreground">كلمة المرور (8 خانات على الأقل، أحرف وأرقام)</span>
          <div className="mt-1.5"><PasswordInput minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} required className="w-full rounded-2xl border border-input bg-card/70 px-4 py-3.5 text-foreground outline-none focus:border-primary" /></div></label>
        {mode === "signup" && (
          <label className="flex items-start gap-3 text-start text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required className="mt-1 h-4 w-4 accent-primary" />
            <span>أوافق على <a href="/privacy" target="_blank" className="text-primary underline">سياسة الخصوصية</a>، وعلى تلقي رسائل واتساب بكل جديد وبالعروض والحملات.</span>
          </label>
        )}
        {err && <p className="text-center text-sm text-destructive">{err}</p>}
        <button disabled={busy} className="btn-gold w-full rounded-2xl py-4 font-semibold transition active:scale-[.98] disabled:opacity-60">{busy ? "..." : mode === "signup" ? "إنشاء الحساب" : "دخول"}</button>
        <button type="button" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setErr(null); }} className="w-full text-sm text-primary">
          {mode === "signup" ? "لديك حساب؟ سجّل الدخول" : "ليس لديك حساب؟ أنشئ حساباً"}
        </button>
      </form>
    </main>
  );
}

const MOVE: Record<string, string> = { Earned: "نقاط من مشتريات", Redeemed: "استبدال مكافأة", Expired: "نقاط منتهية", Adjusted: "تعديل", Adjustment: "تعديل", Refund: "استرداد نقاط — انتهاء صلاحية كوبون" };
const VSTATUS: Record<string, string> = { Active: "صالح", Redeemed: "مستخدم", Expired: "منتهي", Cancelled: "ملغى" };
const ERR: Record<string, string> = { insufficient_points: "رصيدك من النقاط غير كافٍ", reward_unavailable: "هذه المكافأة غير متاحة حالياً" };

function Dashboard({ userId, onSignOut }: { userId: string; onSignOut: () => void }) {
  const [big, setBig] = useState<string | null>(null);
  const [tab, setTab] = useState<"card" | "rewards" | "history" | "settings">("card");
  const [confirm, setConfirm] = useState<ActiveReward | null>(null);
  const [busy, setBusy] = useState(false);
  const { name, token, points, moves, vouchers, rewards, liveVouchers, movesPage, vouchersPage, livePage, rewardsPage, reload } = useCustomerData(userId);
  const first = name.split(" ")[0];
  const now = Date.now();
  const live = liveVouchers.filter((v) => v.status === "Active" && new Date(v.expires_at).getTime() > now);
  const redeem = async () => {
    if (!confirm || busy) return; setBusy(true);
    try {
      const { error } = await supabase.rpc("issue_voucher", { _reward: confirm.id, _request: crypto.randomUUID() });
      if (error) { const k = Object.keys(ERR).find((x) => error.message.includes(x)); toast.error((k ? ERR[k] : undefined) ?? arabicError(error.message)); return; }
      toast.success("تم إصدار الكوبون — اعرضه على الكاشير"); setConfirm(null); setTab("card"); await reload();
    } finally { setBusy(false); }
  };
  const date = (d: string) => new Date(d).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" });
  return (
    <main className="ambient min-h-screen px-5 pb-16 pt-6">
      <div className="mx-auto max-w-md space-y-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3"><div className="logo-frame flex h-12 w-12 items-center justify-center p-1.5 before:hidden"><Logo className="w-full rounded-lg" /></div><div><p className="eyebrow" dir="ltr">MEMBER</p><h1 className="mt-0.5 text-xl font-semibold">نورت روبوستا يا <span className="text-primary">{first}</span></h1></div></div>
          <button onClick={onSignOut} aria-label="تسجيل الخروج" className="glass rounded-2xl p-3 text-primary"><LogOut className="h-5 w-5" /></button>
        </header>
        <div className="card-sheen rise rounded-3xl border border-primary/40 p-6 text-center">
          <p className="eyebrow" dir="ltr">POINTS</p>
          <p className="mt-2 font-display text-5xl text-primary">{formatPoints(points)}</p>
          <p className="mt-1 text-sm text-muted-foreground">نقطة متاحة — كل شيكل تدفعه = نقطة</p>
        </div>
        <div className="glass grid grid-cols-4 gap-1 rounded-2xl p-1 text-sm">
          {([["card", "رمزي", QrCode], ["rewards", "المكافآت", Gift], ["history", "السجل", History], ["settings", "الإعدادات", Settings]] as const).map(([id, l, I]) => (
            <button key={id} onClick={() => setTab(id)} className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 ${tab === id ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}><I className="h-4 w-4" />{l}</button>
          ))}
        </div>
        {tab === "card" && <>
          <section className="glass rounded-3xl p-6 text-center">
            <p className="eyebrow" dir="ltr">MEMBER PASS</p><h2 className="mt-1 text-lg">رمزك الشخصي</h2>
            <p className="mt-1 text-xs text-muted-foreground">اعرضه على الكاشير لإضافة نقاط مشترياتك</p>
            <div className="mx-auto mt-5 w-fit rounded-3xl bg-foreground p-5 shadow-[var(--shadow-gold)]">{token && <QRCodeSVG value={token} size={160} bgColor="transparent" fgColor="#171717" />}</div>
            <button onClick={() => token && setBig(token)} className="mx-auto mt-4 flex items-center gap-2 rounded-2xl border border-border px-5 py-2.5 text-sm text-primary"><Maximize2 className="h-4 w-4" />تكبير</button>
          </section>
          {live.map((v) => (
            <section key={v.id} className="glass rounded-3xl p-6 text-center">
              <p className="eyebrow" dir="ltr">VOUCHER</p><h2 className="mt-1 text-lg">{v.reward_name}</h2>
              <p className="mt-1 text-xs text-muted-foreground">صالح حتى {date(v.expires_at)}</p>
              <p className="mt-2 text-xs text-muted-foreground">إذا لم تصرف الكوبون عند الكاشير قبل انتهاء الصلاحية، تعود نقاطه كاملة إلى رصيدك تلقائياً.</p>
              <button onClick={() => setBig(v.qr_data)} className="mx-auto mt-4 block w-fit rounded-3xl bg-foreground p-4"><QRCodeSVG value={v.qr_data} size={130} bgColor="transparent" fgColor="#171717" /></button>
              <p className="mt-3 font-display text-2xl tracking-[.3em] text-primary" dir="ltr">{v.redemption_code}</p>
            </section>
          ))}
          <LoadMore {...livePage} />
        </>}
        {tab === "rewards" && (
          <section className="space-y-3">
            {rewards.length === 0 ? <p className="glass rounded-3xl p-6 text-center text-sm text-muted-foreground">لا توجد مكافآت متاحة حالياً.</p> : rewards.map((r) => {
              const ok = points >= Number(r.points_cost);
              return (
                <div key={r.id} className="glass rounded-3xl p-5">
                  <div className="flex items-start justify-between gap-3"><div><p className="text-lg">{r.name}</p><p className="text-xs text-muted-foreground">{rewardBenefit(r as never)} · صلاحية {r.validity_days} يوم</p></div><span className="shrink-0 text-primary">{formatPoints(Number(r.points_cost))} نقطة</span></div>
                  {r.description && <p className="mt-2 text-sm text-muted-foreground">{r.description}</p>}
                  <button disabled={!ok} onClick={() => setConfirm(r)} className="btn-gold mt-4 w-full rounded-2xl py-3 disabled:opacity-40">{ok ? "استبدال" : `ينقصك ${formatPoints(Number(r.points_cost) - points)} نقطة`}</button>
                </div>
              );
            })}
            <LoadMore {...rewardsPage} />
          </section>
        )}
        {tab === "settings" && <AccountSettings name={name} onSignOut={onSignOut} />}
        {tab === "history" && <>
          <section className="glass rounded-3xl p-6">
            <h2 className="flex items-center gap-2 text-lg"><History className="h-5 w-5 text-primary" />حركة النقاط</h2>
            {moves.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">لا توجد حركة بعد — زيارتك الأولى بانتظارك.</p> : (
              <ul className="mt-4 divide-y divide-border">
                {moves.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <span>{MOVE[m.transaction_type] ?? m.transaction_type}<span className="block text-xs text-muted-foreground">{date(m.created_at)}</span></span>
                    <span className={Number(m.points_amount) >= 0 ? "text-primary" : "text-muted-foreground"} dir="ltr">{Number(m.points_amount) >= 0 ? "+" : ""}{formatPoints(Number(m.points_amount))}</span>
                  </li>
                ))}
              </ul>
            )}
            <LoadMore {...movesPage} />
          </section>
          <section className="glass rounded-3xl p-6">
            <h2 className="flex items-center gap-2 text-lg"><Gift className="h-5 w-5 text-primary" />كوبوناتي</h2>
            {vouchers.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">لم تستبدل أي مكافأة بعد.</p> : (
              <ul className="mt-4 divide-y divide-border">
                {vouchers.map((v) => {
                  const st = v.status === "Active" && new Date(v.expires_at).getTime() <= now ? "Expired" : v.status;
                  return <li key={v.id} className="flex items-center justify-between gap-3 py-3 text-sm"><span>{v.reward_name}<span className="block text-xs text-muted-foreground">{date(v.created_at)}</span></span><span className="text-muted-foreground">{v.refunded_at ? "منتهي — أُعيدت النقاط" : VSTATUS[st] ?? st}</span></li>;
                })}
              </ul>
            )}
            <LoadMore {...vouchersPage} />
          </section>
        </>}
      </div>
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-6">
          <div className="glass w-full max-w-sm space-y-4 rounded-3xl p-6 text-center">
            <h2 className="text-lg">تأكيد الاستبدال</h2>
            <p className="text-sm text-muted-foreground">سيتم خصم <span className="text-primary">{formatPoints(Number(confirm.points_cost))}</span> نقطة مقابل «{confirm.name}»، ويبقى لك {formatPoints(points - Number(confirm.points_cost))} نقطة.</p>
            <p className="text-sm text-muted-foreground">إذا لم تصرف الكوبون عند الكاشير قبل انتهاء الصلاحية، ستعود نقاطك كاملة إلى رصيدك تلقائياً.</p>
            <button disabled={busy} onClick={() => void redeem()} className="btn-gold w-full rounded-2xl py-3 disabled:opacity-60">{busy ? "..." : "تأكيد"}</button>
            <button onClick={() => setConfirm(null)} className="w-full py-2 text-sm text-muted-foreground">إلغاء</button>
          </div>
        </div>
      )}
      {big && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background/95 p-6" onClick={() => setBig(null)}>
          <button aria-label="إغلاق" className="absolute end-6 top-6 text-primary"><X /></button>
          <div className="rounded-3xl bg-foreground p-6"><QRCodeSVG value={big} size={280} bgColor="transparent" fgColor="#171717" /></div>
          <p className="text-muted-foreground">ارفع سطوع الشاشة لمسح أسرع</p>
        </div>
      )}
    </main>
  );
}

function AccountSettings({ name, onSignOut }: { name: string; onSignOut: () => void }) {
  const [cur, setCur] = useState(""); const [pw, setPw] = useState(""); const [busy, setBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false); const del = useServerFn(deleteMyAccount);
  const [phone, setPhone] = useState("");
  const cls = "w-full rounded-2xl border border-input bg-card/70 px-4 py-3 text-foreground outline-none focus:border-primary";
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => setPhone(String(data.user?.user_metadata?.["phone"] ?? ""))); }, []);
  const change = async (e: React.FormEvent) => {
    e.preventDefault(); if (!isStrongPassword(pw)) return void toast.error(PASSWORD_RULE);
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    const check = await supabase.auth.signInWithPassword({ email: u.user?.email ?? "", password: cur });
    if (check.error) { setBusy(false); return void toast.error("كلمة المرور الحالية غير صحيحة"); }
    const { error } = await supabase.auth.updateUser({ password: pw, current_password: cur } as never);
    setBusy(false);
    if (error) toast.error(arabicError(error.message)); else { toast.success("تم تغيير كلمة المرور"); setCur(""); setPw(""); }
  };
  const remove = async () => {
    setBusy(true);
    try { await del(); toast.success("تم حذف حسابك"); await supabase.auth.signOut(); onSignOut(); }
    catch (e) { toast.error((e as Error).message); setBusy(false); }
  };
  return <>
    <section className="glass space-y-1 rounded-3xl p-6">
      <h2 className="text-lg">حسابي</h2>
      <p className="text-sm text-muted-foreground">الاسم: <span className="text-foreground">{name}</span></p>
      {phone && <p className="text-sm text-muted-foreground">الجوال: <span className="text-foreground" dir="ltr">+{phone}</span></p>}
    </section>
    <form onSubmit={change} className="glass space-y-3 rounded-3xl p-6">
      <h2 className="text-lg">تغيير كلمة المرور</h2>
      <PasswordInput placeholder="كلمة المرور الحالية" value={cur} onChange={(e) => setCur(e.target.value)} required className={cls} />
      <PasswordInput placeholder="كلمة المرور الجديدة" minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} required className={cls} />
      <button disabled={busy} className="btn-gold w-full rounded-2xl py-3 disabled:opacity-60">حفظ</button>
    </form>
    <section className="glass space-y-3 rounded-3xl p-6">
      <h2 className="text-lg text-destructive">حذف الحساب</h2>
      <p className="text-sm text-muted-foreground">سيُحذف حسابك ونقاطك وكوبوناتك نهائياً ولا يمكن استرجاعها.</p>
      {!confirmDel ? <button onClick={() => setConfirmDel(true)} className="w-full rounded-2xl border border-destructive py-3 text-destructive">حذف حسابي</button> : (
        <div className="space-y-2"><button disabled={busy} onClick={() => void remove()} className="w-full rounded-2xl bg-destructive py-3 text-destructive-foreground disabled:opacity-60">{busy ? "..." : "تأكيد الحذف النهائي"}</button>
          <button onClick={() => setConfirmDel(false)} className="w-full py-2 text-sm text-muted-foreground">إلغاء</button></div>
      )}
    </section>
  </>;
}
