import { getPdfById } from "../actions";
import ViewerClient from "./viewer-client";

export default async function ViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pdf = await getPdfById(id);

  if (!pdf) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#0a0a0f] text-white/40 font-mono text-xs">
        PDF not found
      </div>
    );
  }

  const { data: { publicUrl } } = await (await import("@/lib/supabase-admin")).createAdminClient()
    .storage.from("pdfs").getPublicUrl(pdf.file_path);

  return <ViewerClient title={pdf.title} url={publicUrl} />;
}