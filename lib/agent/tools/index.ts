import { createSdkMcpServer, tool } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { appendJobStep } from "@/lib/db/jobs";
import { getJobContext } from "@/lib/agent/context";
import {
  fetchBundle,
  grepLeaks,
  computeHealthScore,
  type BundleFetchResult,
} from "@/lib/agent/tools/handlers";
import { planProxyFix, openGithubPr } from "@/lib/agent/tools/github-tools";
import type { ScanLeak } from "@/lib/types";

export type ToolName =
  | "fetch_bundle"
  | "grep_leaks"
  | "plan_proxy_fix"
  | "open_github_pr";

async function logToolStep(
  toolName: ToolName,
  step: string,
  input: Record<string, unknown>,
  output: Record<string, unknown>,
  status: "completed" | "failed",
  durationMs: number,
  error?: string
) {
  const { jobId } = getJobContext();
  await appendJobStep(jobId, {
    step,
    toolName,
    input,
    output: error ? { ...output, error } : output,
    status,
    durationMs,
  });
}

export async function executeFetchBundle(url: string): Promise<BundleFetchResult> {
  const start = Date.now();
  const input = { url };
  try {
    const result = await fetchBundle(url);
    getJobContext().artifacts.bundle = result;
    await logToolStep(
      "fetch_bundle",
      "Fetched HTML and JS bundles",
      input,
      {
        bundleCount: result.bundles.length,
        hasLlmsTxt: result.hasLlmsTxt,
        url: result.url,
      },
      "completed",
      Date.now() - start
    );
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "fetch failed";
    await logToolStep("fetch_bundle", "Bundle fetch failed", input, {}, "failed", Date.now() - start, message);
    throw error;
  }
}

export async function executeGrepLeaks(params: {
  html?: string;
  bundles?: { url: string; content: string }[];
}): Promise<{ leaks: ScanLeak[]; healthScore: number }> {
  const start = Date.now();
  try {
    const leaks = grepLeaks(params);
    const healthScore = computeHealthScore(leaks);
    const ctx = getJobContext();
    ctx.artifacts.leaks = leaks;
    ctx.artifacts.healthScore = healthScore;
    await logToolStep(
      "grep_leaks",
      `Scanned bundles for credential leaks (${leaks.length} found)`,
      { bundleCount: params.bundles?.length ?? 0 },
      { leakCount: leaks.length, healthScore },
      "completed",
      Date.now() - start
    );
    return { leaks, healthScore };
  } catch (error) {
    const message = error instanceof Error ? error.message : "grep failed";
    await logToolStep("grep_leaks", "Leak scan failed", params as Record<string, unknown>, {}, "failed", Date.now() - start, message);
    throw error;
  }
}

export async function executePlanProxyFix(
  leaks: { title: string; description: string }[]
): Promise<{ proxyCode: string; filePath: string }> {
  const start = Date.now();
  try {
    const result = await planProxyFix(leaks);
    getJobContext().artifacts.proxyCode = result.proxyCode;
    await logToolStep(
      "plan_proxy_fix",
      "Generated server-side proxy route",
      { leakCount: leaks.length },
      { filePath: result.filePath, codeLength: result.proxyCode.length },
      "completed",
      Date.now() - start
    );
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "plan failed";
    await logToolStep("plan_proxy_fix", "Proxy planning failed", { leakCount: leaks.length }, {}, "failed", Date.now() - start, message);
    throw error;
  }
}

export async function executeOpenGithubPr(params: {
  owner: string;
  repo: string;
  proxyCode: string;
  leaks: { title: string }[];
}): Promise<{ prUrl: string; branch: string }> {
  const start = Date.now();
  try {
    const result = await openGithubPr(params);
    getJobContext().artifacts.pr = result;
    await logToolStep(
      "open_github_pr",
      "Opened GitHub pull request",
      { owner: params.owner, repo: params.repo },
      { prUrl: result.prUrl, branch: result.branch },
      "completed",
      Date.now() - start
    );
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "PR failed";
    await logToolStep(
      "open_github_pr",
      "GitHub PR creation failed",
      { owner: params.owner, repo: params.repo },
      {},
      "failed",
      Date.now() - start,
      message
    );
    throw error;
  }
}

/** MCP tool definitions for Claude Agent SDK */
export const fetchBundleTool = tool(
  "fetch_bundle",
  "Fetch HTML and JavaScript bundles from a target URL for security auditing.",
  { url: z.string().describe("Target URL to scan") },
  async (args) => {
    const result = await executeFetchBundle(args.url);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            url: result.url,
            bundleCount: result.bundles.length,
            hasLlmsTxt: result.hasLlmsTxt,
          }),
        },
      ],
    };
  }
);

export const grepLeaksTool = tool(
  "grep_leaks",
  "Scan HTML and JS bundle strings for exposed API credentials (OpenAI, Anthropic, Stripe, Supabase).",
  {
    html: z.string().optional(),
    bundles: z
      .array(z.object({ url: z.string(), content: z.string() }))
      .optional(),
  },
  async (args) => {
    const result = await executeGrepLeaks(args);
    return {
      content: [{ type: "text", text: JSON.stringify(result) }],
    };
  }
);

export const planProxyFixTool = tool(
  "plan_proxy_fix",
  "Generate a Next.js App Router proxy route at app/api/proxy/route.ts to fix leaked credentials.",
  {
    leaks: z.array(
      z.object({ title: z.string(), description: z.string() })
    ),
  },
  async (args) => {
    const result = await executePlanProxyFix(args.leaks);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ filePath: result.filePath, preview: result.proxyCode.slice(0, 500) }),
        },
      ],
    };
  }
);

export const openGithubPrTool = tool(
  "open_github_pr",
  "Create a git branch, commit the proxy fix file, and open a GitHub pull request.",
  {
    owner: z.string(),
    repo: z.string(),
    proxyCode: z.string(),
    leaks: z.array(z.object({ title: z.string() })),
  },
  async (args) => {
    const result = await executeOpenGithubPr(args);
    return {
      content: [{ type: "text", text: JSON.stringify(result) }],
    };
  }
);

export function createVibePatchMcpServer() {
  return createSdkMcpServer({
    name: "vibepatch",
    version: "1.0.0",
    instructions:
      "VibePatch security tools. Run fetch_bundle then grep_leaks for audits. For fixes run plan_proxy_fix then open_github_pr.",
    alwaysLoad: true,
    tools: [fetchBundleTool, grepLeaksTool, planProxyFixTool, openGithubPrTool],
  });
}

export const TOOL_HANDLERS = {
  fetch_bundle: executeFetchBundle,
  grep_leaks: executeGrepLeaks,
  plan_proxy_fix: executePlanProxyFix,
  open_github_pr: executeOpenGithubPr,
} as const;
