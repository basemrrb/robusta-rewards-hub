// Served from the project's own public/ folder so the logo loads on any host
// (Lovable preview, published app, or a self-hosted Cloudflare Worker).
const LOGO_SRC = "/robusta-logo.jpg";

import { Coffee, Gift } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return <img src={LOGO_SRC} alt="ROBUSTA Cafe and More" className={cn("mx-auto select-none", className)} />;
}

export const STAMPS_FOR_REWARD = 6;

/** Simple coffee-bean mark used as the card's signature detail. */
function Bean({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      <ellipse cx="12" cy="16" rx="9" ry="13" />
      <path d="M12 4c-4 5 4 11 0 24" />
    </svg>
  );
}

export function StampCard({ stamps, name }: { stamps: number; name?: string }) {
  const ready = stamps >= STAMPS_FOR_REWARD;
  const count = Math.min(stamps, STAMPS_FOR_REWARD);
  return (
    <div className="loyalty-card relative overflow-hidden rounded-3xl border border-border">
      <Bean className="pointer-events-none absolute -bottom-10 -start-8 h-44 w-36 -rotate-12 text-primary/[0.07]" />
      <div className="relative p-6 pb-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-display text-lg font-semibold tracking-[0.3em] text-foreground" dir="ltr">ROBUSTA</p>
            <p className="text-[9px] tracking-[0.45em] text-primary" dir="ltr">CAFE · AND · MORE</p>
          </div>
          <Bean className="h-7 w-5 text-primary" />
        </div>
        <div className="mt-6 flex items-end justify-between">
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground">عضو نادي روبوستا</p>
            {name && <h3 className="truncate text-lg text-foreground">{name}</h3>}
          </div>
          <p className="font-display text-3xl font-light text-primary" dir="ltr">{count}<span className="text-base text-muted-foreground">/6</span></p>
        </div>
      </div>
      {/* ticket-style perforation */}
      <div className="relative flex items-center">
        <span className="absolute -start-3 h-6 w-6 rounded-full bg-background" />
        <span className="mx-5 w-full border-t border-dashed border-border" />
        <span className="absolute -end-3 h-6 w-6 rounded-full bg-background" />
      </div>
      <div className="relative p-6 pt-5">
        <div className="grid grid-cols-6 gap-2" dir="rtl">
          {Array.from({ length: STAMPS_FOR_REWARD }).map((_, i) => {
            const filled = i < stamps;
            const last = i === STAMPS_FOR_REWARD - 1;
            const Icon = last ? Gift : Coffee;
            return (
              <div key={i} className={cn("flex aspect-square items-center justify-center rounded-full border transition-colors",
                filled ? "border-primary bg-primary text-primary-foreground stamp-in" : last ? "border-primary/50 text-primary/70" : "border-border text-muted-foreground/40")}
                style={filled ? { animationDelay: `${i * 80}ms` } : undefined}>
                <Icon className="h-1/2 w-1/2" strokeWidth={1.6} />
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          {ready ? <span className="text-primary">مبروك! مشروبك المجاني من اختيارك جاهز ☕</span>
            : <>باقي <span className="text-primary">{STAMPS_FOR_REWARD - stamps}</span> أختام ومشروبك الجاي مجاناً</>}
        </p>
      </div>
    </div>
  );
}
