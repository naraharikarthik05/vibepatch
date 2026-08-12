"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  ChevronRight,
  CreditCard,
  GitBranch,
  Loader2,
} from "lucide-react";
import { GitHubIcon } from "@/components/icons/github";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { BRAND } from "@/lib/constants";
import { cn } from "@/lib/utils";

const steps = [
  { id: "auth", label: "Connect GitHub", icon: GitHubIcon },
  { id: "repo", label: "Select repository", icon: GitBranch },
  { id: "pay", label: "Subscribe", icon: CreditCard },
];

const mockRepos = [
  { id: "1", name: "my-saas-app", fullName: "acme/my-saas-app", private: true },
  { id: "2", name: "marketing-site", fullName: "acme/marketing-site", private: false },
  { id: "3", name: "api-gateway", fullName: "acme/api-gateway", private: true },
];

function OnboardingContent() {
  const searchParams = useSearchParams();
  const initialStep = searchParams.get("step") === "auth" ? 0 : 0;

  const [currentStep, setCurrentStep] = useState(initialStep);
  const [githubConnected, setGithubConnected] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [paying, setPaying] = useState(false);

  const handleGitHubConnect = async () => {
    setConnecting(true);
    await new Promise((r) => setTimeout(r, 1200));
    setGithubConnected(true);
    setConnecting(false);
    setCurrentStep(1);
  };

  const handleSelectRepo = (repoId: string) => {
    setSelectedRepo(repoId);
    setCurrentStep(2);
    setPaywallOpen(true);
  };

  const handlePayment = async () => {
    setPaying(true);
    await new Promise((r) => setTimeout(r, 1500));
    setPaying(false);
    setPaywallOpen(false);
    window.location.href = "/dashboard";
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold">Get started with {BRAND.name}</h1>
        <p className="mt-2 text-muted">
          Connect GitHub, pick a repo, and start auto-fixing leaks.
        </p>
      </div>

      {/* Step indicator */}
      <div className="mb-10 flex items-center justify-center gap-2">
        {steps.map((step, i) => (
          <div key={step.id} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors",
                i <= currentStep
                  ? "bg-primary text-white"
                  : "bg-muted-bg text-muted"
              )}
            >
              {i < currentStep ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={cn(
                "hidden text-sm sm:inline",
                i <= currentStep ? "text-foreground" : "text-muted"
              )}
            >
              {step.label}
            </span>
            {i < steps.length - 1 && (
              <ChevronRight className="mx-1 h-4 w-4 text-muted" />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: GitHub OAuth */}
      {currentStep === 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground text-background">
                <GitHubIcon className="h-7 w-7" />
              </div>
              <CardTitle>Connect your GitHub account</CardTitle>
              <CardDescription>
                VibePatch needs repo access to scan code and open fix PRs on your behalf.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <Button size="lg" onClick={handleGitHubConnect} disabled={connecting}>
                {connecting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <GitHubIcon className="h-4 w-4" />
                )}
                {connecting ? "Connecting..." : "Continue with GitHub"}
              </Button>
              <p className="text-xs text-muted">
                We only request repo scope. Your tokens are encrypted at rest.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Step 2: Repository selection */}
      {currentStep >= 1 && githubConnected && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Select a repository</CardTitle>
              <CardDescription>
                Choose which repo to monitor and auto-fix.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {mockRepos.map((repo) => (
                <button
                  key={repo.id}
                  onClick={() => handleSelectRepo(repo.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border border-border p-4 text-left transition-colors hover:border-primary/40 hover:bg-primary/5",
                    selectedRepo === repo.id && "border-primary bg-primary/5"
                  )}
                >
                  <div>
                    <p className="font-medium">{repo.fullName}</p>
                    <p className="text-xs text-muted">
                      {repo.private ? "Private" : "Public"}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted" />
                </button>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Dodo Payments modal */}
      <Dialog open={paywallOpen} onOpenChange={setPaywallOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Subscribe to {BRAND.name} Pro</DialogTitle>
            <DialogDescription>
              Unlock unlimited scans, auto-fix PRs, and MCP server access.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border border-border bg-muted-bg p-6 text-center">
            <p className="text-3xl font-bold">${BRAND.price}<span className="text-base font-normal text-muted">/mo</span></p>
            <p className="mt-1 text-sm text-muted">Billed via Dodo Payments</p>
          </div>

          <div className="space-y-3">
            <div>
              <Label htmlFor="card">Card number</Label>
              <input
                id="card"
                placeholder="4242 4242 4242 4242"
                className="mt-1 flex h-11 w-full rounded-xl border border-border bg-card px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="exp">Expiry</Label>
                <input
                  id="exp"
                  placeholder="MM/YY"
                  className="mt-1 flex h-11 w-full rounded-xl border border-border bg-card px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
              <div>
                <Label htmlFor="cvc">CVC</Label>
                <input
                  id="cvc"
                  placeholder="123"
                  className="mt-1 flex h-11 w-full rounded-xl border border-border bg-card px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={handlePayment} disabled={paying}>
            {paying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CreditCard className="h-4 w-4" />
            )}
            {paying ? "Processing..." : `Pay $${BRAND.price}/mo`}
          </Button>

          <p className="text-center text-xs text-muted">
            Secured by Dodo Payments · Cancel anytime
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-muted">Loading...</div>}>
      <OnboardingContent />
    </Suspense>
  );
}
