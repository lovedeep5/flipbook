"use server";

import { createServerSupabase } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function getDashboardData() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const [pdfsRes, foldersRes] = await Promise.all([
    supabase.from("pdfs").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("folders").select("*").eq("user_id", user.id).order("name"),
  ]);

  return {
    user,
    pdfs: pdfsRes.data || [],
    folders: foldersRes.data || [],
  };
}

export async function savePdfRecord(
  title: string,
  filePath: string,
  folderId: string | null,
) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    const { error: dbError } = await supabase.from("pdfs").insert({
      user_id: user.id,
      title,
      file_path: filePath,
      folder_id: folderId || null,
    });
    if (dbError) return { error: `Database error: ${dbError.message}` };
    return { ok: true };
  } catch (e: any) {
    return { error: e?.message || "Save failed" };
  }
}

export async function deletePdf(id: string, filePath: string) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    await Promise.all([
      supabase.from("pdfs").delete().eq("id", id).eq("user_id", user.id),
      supabase.storage.from("pdfs").remove([filePath]),
    ]);
    return { ok: true };
  } catch (e: any) {
    return { error: e?.message || "Delete failed" };
  }
}

export async function updatePdfTitle(id: string, title: string) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    await supabase.from("pdfs").update({ title }).eq("id", id).eq("user_id", user.id);
    return { ok: true };
  } catch (e: any) {
    return { error: e?.message || "Rename failed" };
  }
}

export async function createFolder(name: string) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    await supabase.from("folders").insert({ user_id: user.id, name });
    return { ok: true };
  } catch (e: any) {
    return { error: e?.message || "Create folder failed" };
  }
}

export async function deleteFolder(id: string) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized" };

    await supabase.from("folders").delete().eq("id", id).eq("user_id", user.id);
    return { ok: true };
  } catch (e: any) {
    return { error: e?.message || "Delete folder failed" };
  }
}