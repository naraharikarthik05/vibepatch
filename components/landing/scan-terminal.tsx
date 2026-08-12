const LINES = [
  { text: "$ vibepatch scan https://my-app.com", className: "text-[#A1A1AA]", delay: "0s" },
  { text: "▸ Fetching deployed bundle...", className: "text-[#52525B]", delay: "0.5s" },
  { text: "▸ Parsing client JS (3.2MB)", className: "text-[#52525B]", delay: "1.0s" },
  { text: "▸ Extracting string literals → 1,247 candidates", className: "text-[#52525B]", delay: "1.5s" },
  { text: "▸ Checking HTTP headers & env exposure", className: "text-[#52525B]", delay: "2.0s" },
  {
    text: "⚠  3 critical leaks found · Score: 62/100",
    className: "font-semibold text-primary",
    delay: "2.5s",
  },
  {
    text: "Generating fix patches...",
    className: "flex items-center gap-2 text-[#A1A1AA]",
    delay: "2.9s",
    pulse: true,
  },
] as const;

export function ScanTerminal() {
  return (
    <div className="max-w-[640px] overflow-hidden rounded-2xl border border-border bg-card shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
      <div className="flex items-center gap-1.5 border-b border-muted-bg bg-[#FAFAFA] px-4 py-3">
        <div className="h-[11px] w-[11px] rounded-full bg-[#FCA5A5]" />
        <div className="h-[11px] w-[11px] rounded-full bg-[#FDE68A]" />
        <div className="h-[11px] w-[11px] rounded-full bg-[#BBF7D0]" />
        <span className="ml-2 font-mono text-[11px] text-[#A1A1AA]">vibepatch — scan</span>
      </div>
      <div className="space-y-0 bg-card p-5 font-mono text-[12.5px] leading-[1.9]">
        {LINES.map((line) => (
          <div
            key={line.text}
            className={`animate-term-line opacity-0 ${line.className}`}
            style={{ animationDelay: line.delay }}
          >
            {"pulse" in line && line.pulse ? (
              <>
                <span className="inline-block h-[7px] w-[7px] animate-pulse-dot rounded-full bg-[#22C55E]" />
                {line.text}
              </>
            ) : (
              line.text
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
