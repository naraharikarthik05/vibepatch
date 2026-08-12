"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { BRAND } from "@/lib/constants";

const competitors = [
  {
    name: "VibePatch AI",
    price: "$19/mo",
    security: true,
    aeo: true,
    seo: true,
    autoFix: true,
    highlighted: true,
  },
  {
    name: "Snyk",
    price: "$98/mo",
    security: true,
    aeo: false,
    seo: false,
    autoFix: false,
    highlighted: false,
  },
  {
    name: "Semrush",
    price: "$129/mo",
    security: false,
    aeo: false,
    seo: true,
    autoFix: false,
    highlighted: false,
  },
  {
    name: "Manual audit",
    price: "$2,000+",
    security: true,
    aeo: true,
    seo: true,
    autoFix: false,
    highlighted: false,
  },
];

const features = [
  { key: "security", label: "API key leak detection" },
  { key: "aeo", label: "AEO / llms.txt audit" },
  { key: "seo", label: "SEO visibility check" },
  { key: "autoFix", label: "Auto-fix via GitHub PR" },
] as const;

export function CompetitorGrid() {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[640px]">
        <div className="grid grid-cols-5 gap-2 text-sm">
          <div className="p-3 font-medium text-muted">Feature</div>
          {competitors.map((c) => (
            <div
              key={c.name}
              className={`rounded-t-xl p-3 text-center font-semibold ${
                c.highlighted ? "bg-primary text-white" : "bg-muted-bg"
              }`}
            >
              {c.name}
              <div className={`text-xs font-normal ${c.highlighted ? "text-white/80" : "text-muted"}`}>
                {c.price}
              </div>
            </div>
          ))}

          {features.map((feature, i) => (
            <motion.div
              key={feature.key}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              viewport={{ once: true }}
              className="contents"
            >
              <div className="flex items-center border-t border-border p-3 text-muted">
                {feature.label}
              </div>
              {competitors.map((c) => (
                <div
                  key={`${c.name}-${feature.key}`}
                  className={`flex items-center justify-center border-t border-border p-3 ${
                    c.highlighted ? "bg-primary/5" : ""
                  }`}
                >
                  {c[feature.key] ? (
                    <Check className={`h-5 w-5 ${c.highlighted ? "text-primary" : "text-green-600"}`} />
                  ) : (
                    <X className="h-5 w-5 text-muted/40" />
                  )}
                </div>
              ))}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PricingCard() {
  return (
    <Card className="relative overflow-hidden border-primary/20 opacity-90">
      <div className="absolute right-0 top-0 rounded-bl-xl bg-muted-bg px-3 py-1 text-xs font-medium text-muted">
        Coming soon
      </div>
      <CardContent className="p-8">
        <div className="mb-6">
          <h3 className="text-xl font-semibold">Pro</h3>
          <p className="mt-1 text-sm text-muted">
            Auto-fix agent &amp; unlimited scans — launching soon
          </p>
        </div>
        <div className="mb-6">
          <span className="text-4xl font-bold text-muted line-through decoration-2">
            ${BRAND.price}
          </span>
          <span className="text-muted">/month</span>
          <p className="mt-2 text-sm font-medium text-primary">Free scans available now</p>
        </div>
        <ul className="mb-8 space-y-3 text-sm">
          {[
            "Unlimited security scans",
            "AEO + SEO audits",
            "Auto-fix GitHub PRs",
            "MCP server integration",
            "Priority support",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              {item}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
