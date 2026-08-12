export function HeroShieldIllustration() {
  return (
    <div className="relative flex h-[420px] items-center justify-center">
      <div className="absolute h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(216,106,76,0.07)_0%,transparent_70%)]" />
      <div className="animate-float-shield relative">
        <div className="relative h-[260px] w-[220px] overflow-hidden rounded-[36px_36px_56px_56px] border border-border bg-card shadow-[0_24px_64px_rgba(0,0,0,0.1),0_4px_16px_rgba(216,106,76,0.08)]">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,0,0,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.025) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[55%] text-center">
            <svg width="72" height="82" viewBox="0 0 80 90" fill="none" className="mx-auto">
              <path
                d="M40 4L8 17V38C8 58.5 22.5 77 40 83C57.5 77 72 58.5 72 38V17L40 4Z"
                fill="rgba(216,106,76,0.1)"
                stroke="#D86A4C"
                strokeWidth="2"
              />
              <path
                d="M28 44L36 52L54 34"
                stroke="#D86A4C"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="mt-2.5 font-mono text-[10px] font-medium tracking-widest text-primary">
              SECURED
            </div>
          </div>
          <div className="animate-scan-line absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        </div>
        <div className="mx-auto mt-3 h-4 w-[140px] rounded-full bg-[radial-gradient(ellipse,rgba(0,0,0,0.08)_0%,transparent_70%)] blur-md" />
      </div>
    </div>
  );
}
