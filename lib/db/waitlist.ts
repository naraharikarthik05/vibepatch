import { createClient } from "@/lib/supabase/server";

export async function addToWaitlist(params: {
  userId: string;
  userEmail: string;
  scannedUrl: string;
  feature?: string;
}): Promise<{ id: string } | null> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("waitlist")
      .insert({
        user_id: params.userId,
        user_email: params.userEmail,
        scanned_url: params.scannedUrl,
        feature: params.feature ?? "auto_fix",
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return { id: "existing" };
      }
      console.error("Waitlist insert error:", error.message);
      return null;
    }

    return data as { id: string };
  } catch (error) {
    console.error("Waitlist error:", error);
    return null;
  }
}
