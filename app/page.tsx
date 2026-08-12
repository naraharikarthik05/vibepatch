"use client";

import { Suspense } from "react";
import { HeroScanForm } from "@/components/hero-scan-form";
import { HeroShieldIllustration } from "@/components/landing/hero-shield";
import { ScanTerminal } from "@/components/landing/scan-terminal";
import { ComparisonCards } from "@/components/landing/comparison-cards";
import { PricingBlock } from "@/components/landing/pricing-block";

export default function LandingPage() {
  return (
    <div className="animate-fade-up">
      <section id="scan" className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:grid lg:grid-cols-[1fr_460px] lg:items-center lg:gap-[72px] lg:px-8 lg:py-[64px]">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 shadow-[0_1px_4px_rgba(0,0,0,0.05)]">
            <div className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#22C55E]" />
            <span className="text-xs font-semibold text-[#52525B]">
              Live Security Guardrail · 300+ vibe-coders
            </span>
          </div>

          <h1 className="mb-[22px] text-[clamp(44px,4.5vw,68px)] font-extrabold leading-[1.05] tracking-[-2px]">
            Fix Leaked{" "}
            <span className="highlight-mark">
              <span>API Keys</span>
            </span>
            <br />
            in 15 Seconds.
          </h1>

          <p className="mb-9 max-w-[460px] text-lg leading-[1.65] text-muted">
            VibePatch AI scans your deployed app for exposed secrets and opens a GitHub PR
            to fix them — automatically. No copy-paste. No PDFs.
          </p>

          <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-muted-bg" />}>
            <HeroScanForm />
          </Suspense>
        </div>

        <div className="mt-12 hidden lg:block">
          <HeroShieldIllustration />
        </div>
      </section>

      <section className="mx-auto mb-[72px] max-w-7xl px-4 sm:px-8 lg:px-8">
        <ScanTerminal />
      </section>

      <section id="features" className="mx-auto mb-[72px] max-w-7xl px-4 sm:px-8 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="mb-2.5 text-4xl font-extrabold tracking-[-1px]">Why VibePatch AI?</h2>
          <p className="text-base text-muted">The only tool that fixes leaks, not just finds them.</p>
        </div>
        <ComparisonCards />
      </section>

      <section id="pricing" className="mx-auto mb-24 max-w-7xl px-4 pb-8 text-center sm:px-8 lg:px-8">
        <h2 className="mb-2.5 text-4xl font-extrabold tracking-[-1px]">Simple Pricing</h2>
        <p className="mb-11 text-base text-muted">One plan. Everything included.</p>
        <PricingBlock />
      </section>
    </div>
  );
}
