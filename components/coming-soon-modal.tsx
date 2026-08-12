"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/constants";

interface ComingSoonModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scannedUrl: string;
  userEmail: string;
  feature?: "auto_fix" | "pro_plan";
}

export function ComingSoonModal({
  open,
  onOpenChange,
  scannedUrl,
  userEmail,
  feature = "auto_fix",
}: ComingSoonModalProps) {
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    if (!open || registered) return;

    async function register() {
      setLoading(true);
      try {
        const res = await fetch("/api/waitlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scannedUrl, feature }),
        });
        if (res.ok) setRegistered(true);
      } finally {
        setLoading(false);
      }
    }

    register();
  }, [open, scannedUrl, feature, registered]);

  const handleRegister = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scannedUrl, feature }),
      });
      if (res.ok) {
        setRegistered(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const title =
    feature === "pro_plan"
      ? "Pro plan coming soon"
      : "Automated GitHub PR fixing is in private beta";

  const description =
    feature === "pro_plan"
      ? `The ${BRAND.name} Pro plan ($${BRAND.price}/mo) is not available yet. Join the waitlist and we'll notify you at launch.`
      : `Automated GitHub PR Fixing is currently in private beta! We've registered your interest for ${scannedUrl} and will notify ${userEmail} as soon as your 1-click patch engine is ready.`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {registered ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <Check className="h-6 w-6 text-green-600" />
            </div>
            <p className="text-sm font-medium">You&apos;re on the list!</p>
            <p className="text-sm text-muted">
              We&apos;ll email {userEmail} when auto-fix is ready for {scannedUrl}.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-muted-bg p-4 text-sm">
              <p>
                <span className="font-medium">Site:</span> {scannedUrl}
              </p>
              <p className="mt-1">
                <span className="font-medium">Email:</span> {userEmail}
              </p>
            </div>
            <Button size="lg" className="w-full" onClick={handleRegister} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Notify me when it's ready"
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
