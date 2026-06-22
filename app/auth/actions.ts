"use server";

import { createServerSupabase } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { validatePassword, ADMIN_EMAIL, BLOCK_WINDOW_MINUTES, MAX_ATTEMPTS } from "@/lib/auth";
import { cookies } from "next/headers";

export async function signup(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  const pwError = validatePassword(password);
  if (pwError) return { error: pwError };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { is_admin: email === ADMIN_EMAIL },
    },
  });

  if (error) return { error: error.message };
  if (!data.session) return { error: "Check your email for the confirmation link" };

  const cookieStore = await cookies();
  const supabaseCfg = createServerSupabase();
  // ponytail: session is set via cookie in the server client
  return { ok: true };
}

export async function login(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  const adminClient = createAdminClient();

  // Check for blocks
  const windowStart = new Date(Date.now() - BLOCK_WINDOW_MINUTES * 60 * 1000).toISOString();
  const { count } = await adminClient
    .from("login_attempts")
    .select("*", { count: "exact", head: true })
    .eq("email", email)
    .gte("attempted_at", windowStart);

  if (count && count >= MAX_ATTEMPTS) {
    const unlockAt = new Date(Date.now() + BLOCK_WINDOW_MINUTES * 60 * 1000);
    return { error: `Too many attempts. Try again after ${unlockAt.toLocaleTimeString()}.` };
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    await adminClient.from("login_attempts").insert({ email }).maybeSingle();
    return { error: error.message };
  }

  return { ok: true };
}

export async function logout() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
}

export async function getSession() {
  const supabase = await createServerSupabase();
  return supabase.auth.getUser();
}