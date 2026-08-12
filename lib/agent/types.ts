export type JobStatus =
  | "queued"
  | "cloning"
  | "auditing"
  | "planning"
  | "fixing"
  | "verifying"
  | "pr_open"
  | "failed"
  | "completed";

export type JobType = "audit" | "fix" | "batch_audit";

export type StepStatus = "pending" | "running" | "completed" | "failed";

export interface AgentJob {
  id: string;
  user_id: string | null;
  repository_id: string | null;
  scan_id: string | null;
  type: JobType;
  status: JobStatus;
  input: Record<string, unknown>;
  output: Record<string, unknown> | null;
  error: string | null;
  attempt: number;
  max_attempts: number;
  created_at: string;
  updated_at: string;
}

export interface AgentStep {
  id: string;
  job_id: string;
  step: string;
  tool_name: string | null;
  input: Record<string, unknown> | null;
  output: Record<string, unknown> | null;
  status: StepStatus;
  duration_ms: number | null;
  created_at: string;
}

export interface AgentJobWithSteps extends AgentJob {
  steps: AgentStep[];
}

export interface CreateJobInput {
  type: JobType;
  input: Record<string, unknown>;
  userId?: string;
  repositoryId?: string;
  scanId?: string;
  maxAttempts?: number;
}

export interface AppendJobStepInput {
  step: string;
  toolName?: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  status: StepStatus;
  durationMs?: number;
}

export interface UpdateJobStatusInput {
  status: JobStatus;
  output?: Record<string, unknown>;
  error?: string;
  incrementAttempt?: boolean;
}

/** Payload for POST /api/jobs */
export interface EnqueueJobRequest {
  type: JobType;
  input: Record<string, unknown>;
  userId?: string;
  repositoryId?: string;
  scanId?: string;
  maxAttempts?: number;
}

/** Response for POST /api/jobs */
export interface EnqueueJobResponse {
  jobId: string;
  status: JobStatus;
}

/** Response for GET /api/jobs/[id] */
export interface GetJobResponse {
  job: AgentJob;
  steps: AgentStep[];
}

/** Audit job input shape */
export interface AuditJobInput {
  url: string;
  scanType?: "security" | "aeo" | "seo" | "full";
}

/** Fix job input shape */
export interface FixJobInput {
  owner: string;
  repo: string;
  scanId?: string;
  leaks?: { title: string; description: string }[];
}

/** State machine event for logging / worker dispatch */
export interface JobStatusTransitionEvent {
  jobId: string;
  from: JobStatus;
  to: JobStatus;
  timestamp: string;
  reason?: string;
}
