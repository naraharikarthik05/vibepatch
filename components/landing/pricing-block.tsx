import { BRAND } from "@/lib/constants";

const FEATURES = [
  "Unlimited Public Scans",
  "5 Auto PR Fixes / month",
  "MCP Terminal Access",
  "Real-time Monitoring Dashboard",
  "GitHub OAuth Integration",
] as const;

export function PricingBlock() {
  return (
    <div className="mx-auto max-w-[380px] rounded-3xl border border-border bg-card p-9 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
      <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.8px] text-primary">
        Pro Plan
      </div>
      <div className="mb-0.5 text-[56px] font-extrabold tracking-[-2px]">
        ${BRAND.price}
        <span className="text-[22px] font-medium text-muted">/mo</span>
      </div>
      <div className="mb-7 text-[13px] text-[#A1A1AA]">Billed monthly · Cancel anytime</div>
      <div className="mb-7 flex flex-col gap-3 text-left text-sm">
        {FEATURES.map((feature) => (
          <div key={feature} className="flex items-center gap-2.5">
            <div className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-primary/10 text-[9px] text-primary">
              ✓
            </div>
            {feature}
          </div>
        ))}
      </div>
      <button
        type="button"
        disabled
        className="w-full cursor-not-allowed rounded-xl bg-primary/60 px-4 py-[15px] text-[15px] font-bold text-white opacity-80"
      >
        Coming soon
      </button>
    </div>
  );
}
