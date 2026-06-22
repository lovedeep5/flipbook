"use server";

import { createAdminClient } from "@/lib/supabase-admin";
import { createServerSupabase } from "@/lib/supabase-server";
import { BLOCK_WINDOW_MINUTES, MAX_ATTEMPTS, ADMIN_EMAIL } from "@/lib/auth";

export async function getBlockedUsers() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.user_metadata?.is_admin !== true) return { error: "Unauthorized" };

  const windowStart = new Date(Date.now() - BLOCK_WINDOW_MINUTES * 60 * 1000).toISOString();
  const admin = createAdminClient();
  const { data } = await admin.rpc("get_blocked_users" as any, { window_start: windowStart });

  // Fallback: query login_attempts directly
  const { data: attempts } = await admin
    .from("login_attempts")
    .select("email")
    .gte("attempted_at", windowStart);

  const emailCounts: Record<string, number> = {};
  attempts?.forEach((a: any) => { emailCounts[a.email] = (emailCounts[a.email] || 0) + 1; });

  const blocked = Object.entries(emailCounts)
    .filter(([, count]) => count >= MAX_ATTEMPTS)
    .map(([email, attempts]) => ({ email, attempts }));

  return { users: blocked };
}

export async function unblockUser(email: string) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.user_metadata?.is_admin !== true) return { error: "Unauthorized" };

  const admin = createAdminClient();
  await admin.from("login_attempts").delete().eq("email", email.toLowerCase());
  return { ok: true };
}

export async function resetUserPassword(email: string) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.user_metadata?.is_admin !== true) return { error: "Unauthorized" };

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.generateLink({
    type: "recovery",
    email: email.toLowerCase(),
  });
  if (error) return { error: error.message };
  return { ok: true };
}