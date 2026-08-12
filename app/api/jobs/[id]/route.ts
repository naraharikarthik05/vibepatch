import { NextRequest, NextResponse } from "next/server";
import { getJobById } from "@/lib/db/jobs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Job ID is required" }, { status: 400 });
    }

    const result = await getJobById(id);

    if (!result) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const { steps, ...job } = result;

    return NextResponse.json({ job, steps });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch job";
    console.error("GET /api/jobs/[id] error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
