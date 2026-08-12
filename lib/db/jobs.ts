import { validateTransition } from "@/lib/agent/state-machine";
import { createServiceClient } from "@/lib/supabase/server";
import type {
  AgentJob,
  AgentJobWithSteps,
  AgentStep,
  AppendJobStepInput,
  CreateJobInput,
  JobStatus,
  UpdateJobStatusInput,
} from "@/lib/agent/types";

function getClient() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error("Supabase is not configured");
  }
  return createServiceClient();
}

export async function createJob(input: CreateJobInput): Promise<AgentJob> {
  const supabase = getClient();

  const { data, error } = await supabase
    .from("agent_jobs")
    .insert({
      user_id: input.userId ?? null,
      repository_id: input.repositoryId ?? null,
      scan_id: input.scanId ?? null,
      type: input.type,
      status: "queued",
      input: input.input,
      max_attempts: input.maxAttempts ?? 3,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create job: ${error.message}`);
  }

  return data as AgentJob;
}

export async function getJobById(jobId: string): Promise<AgentJobWithSteps | null> {
  const supabase = getClient();

  const { data: job, error: jobError } = await supabase
    .from("agent_jobs")
    .select("*")
    .eq("id", jobId)
    .single();

  if (jobError || !job) {
    return null;
  }

  const { data: steps, error: stepsError } = await supabase
    .from("agent_steps")
    .select("*")
    .eq("job_id", jobId)
    .order("created_at", { ascending: true });

  if (stepsError) {
    throw new Error(`Failed to fetch job steps: ${stepsError.message}`);
  }

  return {
    ...(job as AgentJob),
    steps: (steps ?? []) as AgentStep[],
  };
}

export async function updateJobStatus(
  jobId: string,
  update: UpdateJobStatusInput
): Promise<AgentJob> {
  const supabase = getClient();

  const existing = await getJobById(jobId);
  if (!existing) {
    throw new Error(`Job not found: ${jobId}`);
  }

  validateTransition(
    existing.status,
    update.status,
    existing.attempt,
    existing.max_attempts
  );

  const payload: Record<string, unknown> = {
    status: update.status,
    updated_at: new Date().toISOString(),
  };

  if (update.output !== undefined) {
    payload.output = update.output;
  }

  if (update.error !== undefined) {
    payload.error = update.error;
  }

  if (update.incrementAttempt) {
    payload.attempt = existing.attempt + 1;
  }

  const { data, error } = await supabase
    .from("agent_jobs")
    .update(payload)
    .eq("id", jobId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update job status: ${error.message}`);
  }

  return data as AgentJob;
}

export async function appendJobStep(
  jobId: string,
  stepData: AppendJobStepInput
): Promise<AgentStep> {
  const supabase = getClient();

  const { data, error } = await supabase
    .from("agent_steps")
    .insert({
      job_id: jobId,
      step: stepData.step,
      tool_name: stepData.toolName ?? null,
      input: stepData.input ?? null,
      output: stepData.output ?? null,
      status: stepData.status,
      duration_ms: stepData.durationMs ?? null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to append job step: ${error.message}`);
  }

  return data as AgentStep;
}

export async function listJobs(options?: {
  status?: JobStatus;
  limit?: number;
}): Promise<AgentJob[]> {
  const supabase = getClient();

  let query = supabase
    .from("agent_jobs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(options?.limit ?? 20);

  if (options?.status) {
    query = query.eq("status", options.status);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to list jobs: ${error.message}`);
  }

  return (data ?? []) as AgentJob[];
}

export async function getQueuedJobs(limit = 10): Promise<AgentJob[]> {
  const supabase = getClient();

  const { data, error } = await supabase
    .from("agent_jobs")
    .select("*")
    .eq("status", "queued")
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch queued jobs: ${error.message}`);
  }

  return (data ?? []) as AgentJob[];
}
