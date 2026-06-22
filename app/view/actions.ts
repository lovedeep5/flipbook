"use server";

import { createAdminClient } from "@/lib/supabase-admin";

export async function getPdfById(id: string) {
  const admin = createAdminClient();
  const { data } = await admin.from("pdfs").select("*").eq("id", id).single();
  return data;
}