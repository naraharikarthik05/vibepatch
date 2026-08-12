import { NextRequest, NextResponse } from "next/server";
import type { EnqueueJobRequest, JobType } from "@/lib/agent/types";
import { createJob } from "@/lib/db/jobs";

const VALID_JOB_TYPES: JobType[] = ["audit", "fix", "batch_audit"];

function validateJobInput(type: JobType, input: Record<string, unknown>): string | null {
  if (type === "audit" || type === "batch_audit") {
    if (!input.url || typeof input.url !== "string") {
      return "input.url is required for audit jobs";
    }
  }

  if (type === "fix") {
    if (!input.owner || typeof input.owner !== "string") {
      return "input.owner is required for fix jobs";
    }
    if (!input.repo || typeof input.repo !== "string") {
      return "input.repo is required for fix jobs";
    }
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as EnqueueJobRequest;

    if (!body.type || !VALID_JOB_TYPES.includes(body.type)) {
      return NextResponse.json(
        { error: "type must be one of: audit, fix, batch_audit" },
        { status: 400 }
      );
    }

    if (!body.input || typeof body.input !== "object") {
      return NextResponse.json({ error: "input is required" }, { status: 400 });
    }

    const validationError = validateJobInput(body.type, body.input);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const job = await createJob({
      type: body.type,
      input: body.input,
      userId: body.userId,
      repositoryId: body.repositoryId,
      scanId: body.scanId,
      maxAttempts: body.maxAttempts,
    });

    return NextResponse.json(
      { jobId: job.id, status: job.status },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to enqueue job";
    console.error("POST /api/jobs error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;
    const limit = parseInt(searchParams.get("limit") ?? "20", 10);

    const { listJobs } = await import("@/lib/db/jobs");
    const jobs = await listJobs({
      status: status as import("@/lib/agent/types").JobStatus | undefined,
      limit,
    });

    return NextResponse.json({ jobs });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to list jobs";
    console.error("GET /api/jobs error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
