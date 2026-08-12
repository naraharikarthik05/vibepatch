import { AsyncLocalStorage } from "async_hooks";

export interface AgentJobContext {
  jobId: string;
  jobType: "audit" | "fix" | "batch_audit";
  input: Record<string, unknown>;
  artifacts: {
    bundle?: import("@/lib/agent/tools/handlers").BundleFetchResult;
    leaks?: import("@/lib/types").ScanLeak[];
    healthScore?: number;
    proxyCode?: string;
    pr?: { prUrl: string; branch: string };
  };
}

const storage = new AsyncLocalStorage<AgentJobContext>();

export function runWithJobContext<T>(
  context: Omit<AgentJobContext, "artifacts"> & { artifacts?: AgentJobContext["artifacts"] },
  fn: () => Promise<T>
): Promise<T> {
  return storage.run({ ...context, artifacts: context.artifacts ?? {} }, fn);
}

export function getJobContext(): AgentJobContext {
  const ctx = storage.getStore();
  if (!ctx) {
    throw new Error("Agent job context is not set");
  }
  return ctx;
}

export function tryGetJobContext(): AgentJobContext | null {
  return storage.getStore() ?? null;
}
