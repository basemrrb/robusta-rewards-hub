import { useState, type ReactNode } from "react";
import { Logo } from "./brand";
import { PasswordInput } from "./password-input";

export function PortalLogin({ title, subtitle, idLabel, idType = "text", onSubmit, footer }: {
  title: string; subtitle: string; idLabel: string; idType?: string;
  onSubmit: (id: string, password: string) => Promise<string | null>; footer?: ReactNode;
}) {
  const [id, setId] = useState(""); const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(await onSubmit(id, pw)); setBusy(false); }}
        className="rise w-full max-w-sm space-y-4 rounded-3xl border border-border bg-card p-8">
        <Logo className="w-40" />
        <p className="pt-2 text-center text-xs tracking-[0.35em] text-primary">{subtitle}</p>
        <h1 className="text-center text-2xl">{title}</h1>
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder={idLabel} type={idType} dir="ltr" required autoComplete="username" className="w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary" />
        <PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} placeholder="كلمة المرور" required minLength={8} autoComplete="current-password" className="w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary" />
        {err && <p className="text-center text-sm text-destructive">{err}</p>}
        <button disabled={busy} className="w-full rounded-full bg-primary py-3 text-primary-foreground disabled:opacity-60">{busy ? "..." : "دخول"}</button>
        {footer}
      </form>
    </main>
  );
}
