import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { addToWaitlist } from "@/lib/db/waitlist";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const { scannedUrl, feature = "auto_fix" } = body as {
      scannedUrl: string;
      feature?: string;
    };

    if (!scannedUrl) {
      return NextResponse.json({ error: "scannedUrl is required" }, { status: 400 });
    }

    const entry = await addToWaitlist({
      userId: user.id,
      userEmail: user.email,
      scannedUrl,
      feature,
    });

    if (!entry) {
      return NextResponse.json({ error: "Failed to join waitlist" }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: entry.id });
  } catch (error) {
    console.error("POST /api/waitlist error:", error);
    return NextResponse.json({ error: "Waitlist registration failed" }, { status: 500 });
  }
}
