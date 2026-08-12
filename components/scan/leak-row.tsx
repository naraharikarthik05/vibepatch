import type { ScanLeak } from "@/lib/types";

const SEVERITY_STYLES = {
  critical: {
    border: "bg-[#EF4444]",
    badge: "border-[#FECACA] bg-[#FEF2F2] text-[#EF4444]",
    label: "Critical",
  },
  high: {
    border: "bg-[#EF4444]",
    badge: "border-[#FECACA] bg-[#FEF2F2] text-[#EF4444]",
    label: "Critical",
  },
  medium: {
    border: "bg-[#EAB308]",
    badge: "border-[#FDE047] bg-[#FEFCE8] text-[#A16207]",
    label: "Warning",
  },
  low: {
    border: "bg-[#EAB308]",
    badge: "border-[#FDE047] bg-[#FEFCE8] text-[#A16207]",
    label: "Warning",
  },
} as const;

interface LeakRowProps {
  leak: ScanLeak;
}

export function LeakRow({ leak }: LeakRowProps) {
  const style = SEVERITY_STYLES[leak.severity];
  const location = leak.file
    ? `Found in: ${leak.file}${leak.line ? ` · Line ${leak.line}` : ""}`
    : leak.description;

  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card shadow-[0_2px_6px_rgba(0,0,0,0.04)]">
      <div className="grid grid-cols-[4px_1fr]">
        <div className={style.border} />
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-[22px] sm:py-4">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span
                className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.4px] ${style.badge}`}
              >
                {style.label}
              </span>
              <span className="text-sm font-semibold">{leak.title}</span>
            </div>
            <div className="font-mono text-[11px] text-[#A1A1AA]">{location}</div>
          </div>
          <div className="shrink-0 rounded-md border border-border bg-muted-bg px-2.5 py-1 font-mono text-[11px] text-[#71717A]">
            {leak.severity}
          </div>
        </div>
      </div>
    </div>
  );
}
