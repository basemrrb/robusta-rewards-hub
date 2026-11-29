import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "سياسة الخصوصية — ROBUSTA" },
      { name: "description", content: "كيف تحفظ روبوستا بياناتك وتستخدمها في برنامج الولاء ورسائل واتساب." },
      { property: "og:title", content: "سياسة الخصوصية — ROBUSTA" },
      { property: "og:description", content: "سياسة الخصوصية والإشعارات لبرنامج ولاء روبوستا." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  const items = [
    ["البيانات التي نجمعها", "اسمك ورقم جوالك وسجل مشترياتك ونقاطك ومكافآتك."],
    ["كيف نستخدمها", "لإدارة بطاقة الولاء واحتساب النقاط وإصدار المكافآت."],
    ["رسائل واتساب", "بموافقتك عند التسجيل نرسل لك عبر واتساب كل جديد والعروض والحملات على رقمك المسجّل."],
    ["مشاركة البيانات", "لا نبيع بياناتك ولا نشاركها مع أي جهة خارجية لأغراض تسويقية."],
    ["حذف الحساب", "يمكنك حذف حسابك وكل بياناتك في أي وقت من تبويب «الإعدادات» في بطاقتك."],
  ];
  return (
    <main className="ambient min-h-screen px-6 py-12">
      <article className="mx-auto max-w-lg space-y-5">
        <h1 className="text-2xl font-semibold">سياسة الخصوصية والإشعارات</h1>
        {items.map(([t, d]) => <section key={t} className="glass rounded-2xl p-5"><h2 className="text-primary">{t}</h2><p className="mt-1 text-sm text-muted-foreground">{d}</p></section>)}
        <Link to="/customer" search={{ mode: undefined }} className="block text-center text-sm text-primary">العودة</Link>
      </article>
    </main>
  );
}
