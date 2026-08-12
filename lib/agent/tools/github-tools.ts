import { generateProxyRoute, createSecurityPR } from "@/lib/github";
import type { ScanLeak } from "@/lib/types";

export async function planProxyFix(
  leaks: Pick<ScanLeak, "title" | "description">[]
): Promise<{ proxyCode: string; filePath: string }> {
  const proxyCode = await generateProxyRoute(leaks);
  return {
    proxyCode,
    filePath: "app/api/proxy/route.ts",
  };
}

export async function openGithubPr(params: {
  owner: string;
  repo: string;
  proxyCode: string;
  leaks: { title: string }[];
}): Promise<{ prUrl: string; branch: string }> {
  return createSecurityPR(params);
}
