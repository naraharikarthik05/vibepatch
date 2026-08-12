"use client";

interface CodeDiffProps {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export function CodeDiff({
  before,
  after,
  beforeLabel = "Client bundle (leaked)",
  afterLabel = "app/api/proxy/route.ts (fix)",
}: CodeDiffProps) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-border bg-card shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <div className="flex flex-col gap-3 border-b border-muted-bg bg-[#FAFAFA] px-[22px] py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-bold">Auto-generated Fix</div>
          <div className="text-xs text-[#A1A1AA]">OpenAI key → 3-layer server proxy handler</div>
        </div>
        <div className="flex gap-2">
          <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#EF4444]">
            Before
          </div>
          <div className="rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-semibold text-[#16A34A]">
            After
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-2">
        <div className="border-b border-muted-bg bg-[#FFFBFB] p-5 font-mono text-xs leading-[1.9] lg:border-b-0 lg:border-r">
          <div className="mb-1.5 text-[10px] text-[#A1A1AA]">// {beforeLabel}</div>
          <pre className="overflow-x-auto whitespace-pre-wrap">
            <code className="text-[#71717A]">{before}</code>
          </pre>
        </div>
        <div className="bg-[#FAFFFE] p-5 font-mono text-xs leading-[1.9]">
          <div className="mb-1.5 text-[10px] text-[#A1A1AA]">// {afterLabel}</div>
          <pre className="overflow-x-auto whitespace-pre-wrap">
            <code className="text-[#71717A]">{after}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
