"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  ExternalLink,
  GitPullRequest,
  Plus,
  Server,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MCP_CONFIG } from "@/lib/constants";
import type { DashboardRepository, DashboardScan, DbPrFix } from "@/lib/db";

interface DashboardContentProps {
  repositories: DashboardRepository[];
  prFixes: DbPrFix[];
  scans: DashboardScan[];
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="outline" size="sm" onClick={handleCopy}>
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied ? "Copied" : "Copy JSON"}
    </Button>
  );
}

export function DashboardContent({
  repositories,
  prFixes,
  scans,
}: DashboardContentProps) {
  const mcpJson = JSON.stringify(MCP_CONFIG, null, 2);

  const statusVariant = (s: string) => {
    if (s === "merged") return "success" as const;
    if (s === "open") return "default" as const;
    return "secondary" as const;
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-1 text-muted">Monitor repos, PRs, and MCP integration.</p>
        </div>
        <Button asChild>
          <Link href="/config">
            <Plus className="h-4 w-4" />
            New scan
          </Link>
        </Button>
      </div>

      {/* Connected repositories */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold">Connected repositories</h2>
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="p-4 font-medium">Repository</th>
                  <th className="p-4 font-medium">Visibility</th>
                  <th className="p-4 font-medium">Health</th>
                  <th className="p-4 font-medium">Last scan</th>
                  <th className="p-4 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {repositories.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted">
                      No repositories connected yet.{" "}
                      <Link href="/onboarding" className="text-primary underline">
                        Connect GitHub
                      </Link>
                    </td>
                  </tr>
                ) : (
                  repositories.map((repo, i) => (
                    <motion.tr
                      key={repo.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="border-b border-border last:border-0"
                    >
                      <td className="p-4 font-medium">{repo.fullName}</td>
                      <td className="p-4">
                        <Badge variant="secondary">
                          {repo.private ? "Private" : "Public"}
                        </Badge>
                      </td>
                      <td
                        className={`p-4 font-semibold ${scoreColor(repo.healthScore ?? 0)}`}
                      >
                        {repo.healthScore != null ? `${repo.healthScore}/100` : "—"}
                      </td>
                      <td className="p-4 text-muted">
                        {repo.lastScan
                          ? new Date(repo.lastScan).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="p-4">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/scan?url=https://${repo.name}.vercel.app`}>
                            Scan
                          </Link>
                        </Button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Scan history */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold">Recent scans</h2>
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="p-4 font-medium">URL</th>
                  <th className="p-4 font-medium">Type</th>
                  <th className="p-4 font-medium">Health</th>
                  <th className="p-4 font-medium">Leaks</th>
                  <th className="p-4 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {scans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted">
                      No scans yet.{" "}
                      <Link href="/config" className="text-primary underline">
                        Run your first scan
                      </Link>
                    </td>
                  </tr>
                ) : (
                  scans.map((scan, i) => (
                    <motion.tr
                      key={scan.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="border-b border-border last:border-0"
                    >
                      <td className="max-w-[200px] truncate p-4 font-medium">
                        {scan.url}
                      </td>
                      <td className="p-4">
                        <Badge variant="secondary">{scan.scanType}</Badge>
                      </td>
                      <td
                        className={`p-4 font-semibold ${scoreColor(scan.healthScore)}`}
                      >
                        {scan.healthScore}/100
                      </td>
                      <td className="p-4 text-muted">{scan.leakCount}</td>
                      <td className="p-4 text-muted">
                        {new Date(scan.createdAt).toLocaleDateString()}
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* PR history */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold">PR fix history</h2>
        <div className="space-y-3">
          {prFixes.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted">
                No fix PRs yet. Complete a scan and click &quot;Fix All &amp; Open GitHub PR&quot;.
              </CardContent>
            </Card>
          ) : (
            prFixes.map((pr, i) => (
              <motion.div
                key={pr.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                        <GitPullRequest className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{pr.title}</p>
                        <p className="text-xs text-muted">
                          {pr.repositories?.full_name ?? "—"} ·{" "}
                          {new Date(pr.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={statusVariant(pr.status)}>{pr.status}</Badge>
                      {pr.github_pr_url && (
                        <Button variant="ghost" size="icon" asChild>
                          <a
                            href={pr.github_pr_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* MCP Server setup */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">MCP Server setup</h2>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Server className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">Cursor / Claude MCP integration</CardTitle>
                <CardDescription>
                  Add this to your MCP config to enable VibePatch in your IDE.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <pre className="overflow-x-auto rounded-xl border border-border bg-muted-bg p-4 text-xs leading-relaxed">
                <code className="font-mono">{mcpJson}</code>
              </pre>
              <div className="absolute right-3 top-3">
                <CopyButton text={mcpJson} />
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">
              Replace <code className="rounded bg-muted-bg px-1">vp_live_your_key_here</code> with
              your API key from Settings.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
