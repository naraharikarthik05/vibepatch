import type { ScanLeak } from "@/lib/types";

const FETCH_TIMEOUT_MS = 10_000;

export interface BundleFetchResult {
  url: string;
  html: string;
  headers: Record<string, string>;
  bundles: { url: string; content: string }[];
  hasLlmsTxt: boolean;
}

async function fetchWithTimeout(url: string, timeout = FETCH_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "VibePatch-Scanner/1.0" },
    });
  } finally {
    clearTimeout(id);
  }
}

function extractScriptUrls(html: string, baseUrl: string): string[] {
  const scriptRegex = /<script[^>]+src=["']([^"']+)["']/gi;
  const urls: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const scriptUrl = new URL(match[1], baseUrl).href;
      if (scriptUrl.includes("_next") || scriptUrl.endsWith(".js")) {
        urls.push(scriptUrl);
      }
    } catch {
      // skip invalid URLs
    }
  }

  return urls.slice(0, 8);
}

export async function fetchBundle(url: string): Promise<BundleFetchResult> {
  let normalizedUrl = url.trim();
  if (!normalizedUrl.startsWith("http")) {
    normalizedUrl = `https://${normalizedUrl}`;
  }

  const headers: Record<string, string> = {};
  let html = "";
  const bundles: { url: string; content: string }[] = [];

  try {
    const response = await fetchWithTimeout(normalizedUrl);
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });
    html = await response.text();

    const scriptUrls = extractScriptUrls(html, normalizedUrl);
    for (const scriptUrl of scriptUrls) {
      try {
        const scriptRes = await fetchWithTimeout(scriptUrl, 8_000);
        const content = await scriptRes.text();
        bundles.push({ url: scriptUrl, content });
      } catch {
        // skip unreachable bundles
      }
    }
  } catch (error) {
    throw new Error(
      `Failed to fetch ${normalizedUrl}: ${error instanceof Error ? error.message : "unknown error"}`
    );
  }

  let hasLlmsTxt = false;
  try {
    const llmsRes = await fetchWithTimeout(new URL("/llms.txt", normalizedUrl).href, 5_000);
    hasLlmsTxt = llmsRes.ok;
  } catch {
    hasLlmsTxt = false;
  }

  return { url: normalizedUrl, html, headers, bundles, hasLlmsTxt };
}

export interface GrepLeaksInput {
  html?: string;
  bundles?: { url: string; content: string }[];
}

export const LEAK_PATTERNS = [
  { pattern: /sk-proj-[A-Za-z0-9_-]{20,}/g, name: "OpenAI API Key", severity: "critical" as const },
  { pattern: /sk-ant-api03-[A-Za-z0-9_-]{20,}/g, name: "Anthropic API Key", severity: "critical" as const },
  { pattern: /sk_live_[A-Za-z0-9]{20,}/g, name: "Stripe Live Key", severity: "critical" as const },
  { pattern: /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, name: "Supabase JWT", severity: "high" as const },
  { pattern: /sbp_[a-f0-9]{40}/g, name: "Supabase Service Key", severity: "critical" as const },
];

function maskSecret(match: string): string {
  if (match.length <= 12) return "***";
  return `${match.slice(0, 8)}...REDACTED`;
}

export function grepLeaks(input: GrepLeaksInput): ScanLeak[] {
  const leaks: ScanLeak[] = [];
  const sources: { label: string; text: string }[] = [];

  if (input.html) {
    sources.push({ label: "index.html", text: input.html });
  }

  for (const bundle of input.bundles ?? []) {
    sources.push({ label: bundle.url, text: bundle.content });
  }

  for (const source of sources) {
    for (const { pattern, name, severity } of LEAK_PATTERNS) {
      const regex = new RegExp(pattern.source, pattern.flags);
      let match: RegExpExecArray | null;
      while ((match = regex.exec(source.text)) !== null) {
        leaks.push({
          id: `${source.label}-${leaks.length}`,
          severity,
          title: `Exposed ${name}`,
          description: `Found ${maskSecret(match[0])} in ${source.label}. Move to server-side environment variables.`,
          file: source.label,
        });
      }
    }
  }

  return leaks;
}

export function computeHealthScore(leaks: ScanLeak[]): number {
  const criticalCount = leaks.filter((l) => l.severity === "critical").length;
  const highCount = leaks.filter((l) => l.severity === "high").length;
  const mediumCount = leaks.filter((l) => l.severity === "medium").length;
  return Math.max(0, 100 - criticalCount * 25 - highCount * 15 - mediumCount * 8);
}
