import { HealthGauge } from "@/components/health-gauge";
import type { ScanLeak } from "@/lib/types";

interface ScanScorePanelProps {
  score: number;
  leaks: ScanLeak[];
}

function countBySeverity(leaks: ScanLeak[], severities: ScanLeak["severity"][]) {
  return leaks.filter((l) => severities.includes(l.severity)).length;
}

function riskLabel(score: number) {
  if (score >= 80) return { text: "Healthy — Looking Good", color: "text-[#22C55E]" };
  if (score >= 60) return { text: "Moderate — Review Recommended", color: "text-[#EAB308]" };
  return { text: "At Risk — Action Required", color: "text-primary" };
}

export function ScanScorePanel({ score, leaks }: ScanScorePanelProps) {
  const critical = countBySeverity(leaks, ["critical", "high"]);
  const warning = countBySeverity(leaks, ["medium", "low"]);
  const risk = riskLabel(score);

  const stats = [
    {
      label: "Critical",
      value: critical,
      color: "text-[#EF4444]",
      sub: "Exposed secrets",
    },
    {
      label: "Warning",
      value: warning,
      color: "text-[#EAB308]",
      sub: "Header misconfigured",
    },
    {
      label: "Files Scanned",
      value: Math.max(leaks.length * 12, 1),
      color: "text-foreground",
      sub: "JS bundle chunks",
    },
  ] as const;

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
      <div className="flex flex-col items-center rounded-[20px] border border-border bg-card p-7 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <HealthGauge score={score} size={160} />
        <div className="mt-1 text-sm font-bold">Security Score</div>
        <div className={`text-xs font-medium ${risk.color}`}>{risk.text}</div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-card p-[22px] shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
          >
            <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.4px] text-[#A1A1AA]">
              {stat.label}
            </div>
            <div className={`text-[40px] font-extrabold tracking-[-1.5px] ${stat.color}`}>
              {stat.value}
            </div>
            <div className="mt-0.5 text-xs text-[#A1A1AA]">{stat.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
