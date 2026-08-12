import { createServiceClient } from "@/lib/supabase/server";
import type { ScanLeak, ScanResult, ScanType } from "@/lib/types";

export interface DbScan {
  id: string;
  user_id: string | null;
  repository_id: string | null;
  url: string;
  scan_type: ScanType;
  health_score: number | null;
  leaks: ScanLeak[];
  aeo_summary: string | null;
  seo_summary: string | null;
  headers: Record<string, string>;
  has_llms_txt: boolean;
  status: "pending" | "running" | "completed" | "failed";
  created_at: string;
}

export interface DbRepository {
  id: string;
  user_id: string;
  github_repo_id: number;
  full_name: string;
  name: string;
  is_private: boolean;
  default_branch: string;
  created_at: string;
}

export interface DbPrFix {
  id: string;
  user_id: string;
  repository_id: string;
  scan_id: string | null;
  github_pr_number: number | null;
  github_pr_url: string | null;
  branch_name: string;
  title: string;
  status: "open" | "merged" | "closed";
  created_at: string;
  updated_at: string;
  repositories?: { full_name: string } | null;
}

export interface DashboardRepository {
  id: string;
  name: string;
  fullName: string;
  private: boolean;
  lastScan?: string;
  healthScore?: number;
}

export interface DashboardScan {
  id: string;
  url: string;
  scanType: ScanType;
  healthScore: number;
  leakCount: number;
  createdAt: string;
}

export async function saveScan(
  result: ScanResult,
  scanType: ScanType,
  options?: { userId?: string; repositoryId?: string }
): Promise<DbScan | null> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return null;
    }

    const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("scans")
    .insert({
      user_id: options?.userId ?? null,
      repository_id: options?.repositoryId ?? null,
      url: result.url,
      scan_type: scanType,
      health_score: result.healthScore,
      leaks: result.leaks,
      aeo_summary: result.aeoSummary,
      seo_summary: result.seoSummary,
      headers: result.headers,
      has_llms_txt: result.hasLlmsTxt,
      status: "completed",
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to save scan:", error.message);
    return null;
  }

  return data as DbScan;
  } catch (error) {
    console.error("Failed to save scan:", error);
    return null;
  }
}

export async function getScans(limit = 20): Promise<DbScan[]> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return [];
    const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("scans")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Failed to fetch scans:", error.message);
    return [];
  }

  return (data ?? []) as DbScan[];
  } catch {
    return [];
  }
}

export async function getScanById(id: string): Promise<DbScan | null> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("scans")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as DbScan;
}

export async function getRepositories(): Promise<DashboardRepository[]> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return [];
    const supabase = createServiceClient();

  const { data: repos, error } = await supabase
    .from("repositories")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch repositories:", error.message);
    return [];
  }

  if (!repos?.length) return [];

  const { data: scans } = await supabase
    .from("scans")
    .select("repository_id, health_score, created_at")
    .order("created_at", { ascending: false });

  const latestByRepo = new Map<string, { healthScore: number; lastScan: string }>();
  for (const scan of scans ?? []) {
    if (!scan.repository_id || latestByRepo.has(scan.repository_id)) continue;
    latestByRepo.set(scan.repository_id, {
      healthScore: scan.health_score ?? 0,
      lastScan: scan.created_at,
    });
  }

  return (repos as DbRepository[]).map((repo) => {
    const latest = latestByRepo.get(repo.id);
    return {
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      private: repo.is_private,
      lastScan: latest?.lastScan,
      healthScore: latest?.healthScore,
    };
  });
  } catch {
    return [];
  }
}

export async function getPrFixes(limit = 20): Promise<DbPrFix[]> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return [];
    const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("pr_fixes")
    .select("*, repositories(full_name)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Failed to fetch PR fixes:", error.message);
    return [];
  }

  return (data ?? []) as DbPrFix[];
  } catch {
    return [];
  }
}

export async function getDashboardData(): Promise<{
  repositories: DashboardRepository[];
  prFixes: DbPrFix[];
  scans: DashboardScan[];
}> {
  const [repositories, prFixes, scans] = await Promise.all([
    getRepositories(),
    getPrFixes(),
    getScans(10),
  ]);

  return {
    repositories,
    prFixes,
    scans: scans.map((s) => ({
      id: s.id,
      url: s.url,
      scanType: s.scan_type,
      healthScore: s.health_score ?? 0,
      leakCount: Array.isArray(s.leaks) ? s.leaks.length : 0,
      createdAt: s.created_at,
    })),
  };
}
