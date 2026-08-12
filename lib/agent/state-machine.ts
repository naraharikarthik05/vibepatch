import type { JobStatus, JobStatusTransitionEvent } from "@/lib/agent/types";

/** Terminal states — no further transitions allowed */
const TERMINAL_STATUSES: ReadonlySet<JobStatus> = new Set(["completed"]);

/** Valid transitions keyed by current status */
const TRANSITIONS: Record<JobStatus, readonly JobStatus[]> = {
  queued: ["cloning", "auditing", "failed"],
  cloning: ["auditing", "failed"],
  auditing: ["planning", "completed", "failed"],
  planning: ["fixing", "failed"],
  fixing: ["verifying", "failed"],
  verifying: ["pr_open", "fixing", "failed"],
  pr_open: ["completed", "failed"],
  failed: ["queued"],
  completed: [],
};

export class InvalidJobTransitionError extends Error {
  constructor(
    public readonly from: JobStatus,
    public readonly to: JobStatus
  ) {
    super(`Invalid job transition: ${from} → ${to}`);
    this.name = "InvalidJobTransitionError";
  }
}

export function getAllowedTransitions(status: JobStatus): readonly JobStatus[] {
  return TRANSITIONS[status];
}

export function canTransition(from: JobStatus, to: JobStatus): boolean {
  if (TERMINAL_STATUSES.has(from)) {
    return false;
  }
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(from: JobStatus, to: JobStatus): void {
  if (!canTransition(from, to)) {
    throw new InvalidJobTransitionError(from, to);
  }
}

/**
 * Retry guard: only allow queued retry from failed if attempts remain.
 */
export function canRetry(
  currentStatus: JobStatus,
  targetStatus: JobStatus,
  attempt: number,
  maxAttempts: number
): boolean {
  if (currentStatus !== "failed" || targetStatus !== "queued") {
    return true;
  }
  return attempt < maxAttempts;
}

export function validateTransition(
  from: JobStatus,
  to: JobStatus,
  attempt: number,
  maxAttempts: number
): void {
  assertTransition(from, to);

  if (!canRetry(from, to, attempt, maxAttempts)) {
    throw new Error(
      `Job has exhausted max attempts (${maxAttempts}); cannot retry`
    );
  }
}

export function createTransitionEvent(
  jobId: string,
  from: JobStatus,
  to: JobStatus,
  reason?: string
): JobStatusTransitionEvent {
  return {
    jobId,
    from,
    to,
    timestamp: new Date().toISOString(),
    reason,
  };
}

export function isTerminalStatus(status: JobStatus): boolean {
  return TERMINAL_STATUSES.has(status);
}

export function isActiveStatus(status: JobStatus): boolean {
  return !TERMINAL_STATUSES.has(status) && status !== "failed";
}
