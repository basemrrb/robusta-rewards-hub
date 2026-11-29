import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/robusta/brand";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ROBUSTA — أهلاً بك في برنامج الولاء" },
      { name: "description", content: "سجّل في برنامج ولاء روبوستا واجمع النقاط مع كل شراء واستبدلها بمكافآت." },
      { property: "og:title", content: "ROBUSTA — برنامج الولاء" },
      { property: "og:description", content: "اجمع النقاط واستبدلها بمكافآت في روبوستا كافيه آند مور." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const steps = [
    { n: "01", t: "سجّل برقم جوالك" },
    { n: "02", t: "نقاط مع كل شراء" },
    { n: "03", t: "استبدلها بمكافآت" },
  ];
  return (
    <main className="ambient flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="rise logo-frame mx-auto flex aspect-square w-60 items-center justify-center p-6">
          <Logo className="w-full rounded-2xl" />
        </div>
        <p className="rise eyebrow mt-10 text-center" dir="ltr" style={{ animationDelay: "100ms" }}>ROBUSTA MEMBERS CLUB</p>
        <h1 className="rise mt-3 text-center text-3xl font-semibold leading-snug text-foreground" style={{ animationDelay: "160ms" }}>
          قهوتك المفضّلة<br /><span className="text-primary">تكافئك كل مرة</span>
        </h1>
        <div className="rise mt-8 grid grid-cols-3 gap-2" style={{ animationDelay: "240ms" }}>
          {steps.map((s) => (
            <div key={s.n} className="glass rounded-2xl px-2 py-4 text-center">
              <p className="font-display text-sm text-primary" dir="ltr">{s.n}</p>
              <p className="mt-1 text-xs leading-relaxed text-foreground">{s.t}</p>
            </div>
          ))}
        </div>
        <div className="rise mt-8 space-y-3" style={{ animationDelay: "320ms" }}>
          <Link to="/customer" search={{ mode: "signup" }} className="btn-gold block rounded-2xl py-4 text-center font-semibold transition active:scale-[.98]">انضم إلى النادي</Link>
          <Link to="/customer" search={{ mode: "login" }} className="glass block rounded-2xl py-4 text-center text-foreground transition active:scale-[.98]">لدي حساب، تسجيل الدخول</Link>
        </div>
        <div className="gold-line mx-auto mt-10 w-24" />
        <p className="mt-4 text-center text-[10px] tracking-[0.4em] text-muted-foreground" dir="ltr">CAFE · AND · MORE</p>
      </div>
    </main>
  );
}
