"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getDashboardData, savePdfRecord, deletePdf, updatePdfTitle, createFolder, deleteFolder } from "./actions";
import { logout } from "../auth/actions";
import { createClient } from "@/lib/supabase-client";

interface Pdf { id: string; title: string; file_path: string; folder_id: string | null; created_at: string; }
interface Folder { id: string; name: string; }

export default function DashboardPage() {
  const [pdfs, setPdfs] = useState<Pdf[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newFolder, setNewFolder] = useState("");
  const [editTitle, setEditTitle] = useState<{ id: string; val: string } | null>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getDashboardData().then((data) => {
      if ("error" in data) return router.push("/auth/login");
      setUser(data.user);
      setPdfs(data.pdfs);
      setFolders(data.folders);
      setLoading(false);
    });
  }, [router]);

  const handleUpload = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (uploading) return;

    const fd = new FormData(e.currentTarget);
    const file = fd.get("file") as File | null;
    const title = (fd.get("title") as string || "").trim() || file?.name?.replace(/\.[^.]+$/, "") || "Untitled";
    const folderId = fd.get("folder_id") as string || "";

    if (!file || !file.size) return setError("Select a PDF file");
    if (file.type !== "application/pdf") return setError("Must be a PDF file");
    if (file.size > 100 * 1024 * 1024) return setError("File too large (max 100MB)");

    setUploading(true);
    const supabase = createClient();
    const path = `${user?.id}/${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage.from("pdfs").upload(path, file);
    if (uploadError) {
      setUploading(false);
      if (uploadError.message?.includes("exceeded the maximum allowed size")) {
        return setError("File exceeds Supabase limit — increase file_size_limit in Storage bucket settings to 100MB");
      }
      if (uploadError.message?.includes("bucket")) {
        return setError("Storage bucket not found — run db-setup.sql in Supabase SQL editor");
      }
      return setError(`Upload failed: ${uploadError.message}`);
    }

    const res = await savePdfRecord(title, path, folderId || null);
    setUploading(false);
    if (res.ok) {
      const data = await getDashboardData();
      if (!("error" in data)) setPdfs(data.pdfs);
      e.currentTarget.reset();
      if (fileRef.current) fileRef.current.value = "";
    } else {
      setError(res.error || "Save failed");
    }
  }, [user, uploading]);

  const handleDelete = useCallback(async (id: string, path: string) => {
    if (!confirm("Delete this PDF?")) return;
    await deletePdf(id, path);
    setPdfs((p) => p.filter((x) => x.id !== id));
  }, []);

  const handleRename = useCallback(async (id: string, title: string) => {
    await updatePdfTitle(id, title);
    setEditTitle(null);
  }, []);

  const handleCreateFolder = useCallback(async () => {
    if (!newFolder.trim()) return;
    await createFolder(newFolder.trim());
    const data = await getDashboardData();
    if (!("error" in data)) setFolders(data.folders);
    setNewFolder("");
  }, [newFolder]);

  const handleDeleteFolder = useCallback(async (id: string) => {
    if (!confirm("Delete folder? PDFs inside won't be deleted.")) return;
    await deleteFolder(id);
    setFolders((f) => f.filter((x) => x.id !== id));
    setPdfs((p) => p.map((pdf) => pdf.folder_id === id ? { ...pdf, folder_id: null } : pdf));
  }, []);

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#0a0a0f]">
        <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#0a0a0f] text-white font-mono">
      {/* Header */}
      <header className="flex items-center justify-between px-4 h-14 border-b border-white/5">
        <h1 className="text-xs tracking-widest uppercase text-white/50">Dashboard</h1>
        <div className="flex items-center gap-4">
          {user?.user_metadata?.is_admin && (
            <button
              onClick={() => router.push("/admin")}
              className="text-[10px] tracking-wider uppercase text-yellow-500/60 hover:text-yellow-400 transition-colors"
            >
              Admin
            </button>
          )}
          <span className="text-[10px] text-white/30">{user?.email}</span>
          <button
            onClick={async () => { await logout(); router.push("/auth/login"); }}
            className="text-[10px] tracking-wider uppercase text-red-400/60 hover:text-red-400 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {error && (
          <div className="bg-red-900/30 border border-red-800/40 rounded px-3 py-2 text-xs font-mono text-red-300">
            {error}
          </div>
        )}

        {/* Upload form */}
        <form onSubmit={handleUpload} className="flex flex-wrap gap-2 items-end">
          <div className="flex-1 min-w-0 space-y-1">
            <label className="text-[10px] text-white/30 uppercase tracking-wider">Title</label>
            <input
              name="title"
              placeholder="Optional title"
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-xs outline-none focus:border-blue-500/50"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-white/30 uppercase tracking-wider">Folder</label>
            <select name="folder_id" className="bg-white/5 border border-white/10 rounded px-3 py-2 text-xs text-white outline-none">
              <option value="">No folder</option>
              {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-white/30 uppercase tracking-wider">PDF</label>
            <input ref={fileRef} name="file" type="file" accept=".pdf" required
              className="text-xs text-white/60 file:bg-blue-600 file:text-white file:border-0 file:rounded file:px-3 file:py-1.5 file:text-xs file:cursor-pointer"
            />
          </div>
          <button type="submit" disabled={uploading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded text-xs tracking-wider uppercase transition-all flex items-center gap-2"
          >
            {uploading && <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </form>

        {/* Folders */}
        <div className="space-y-2">
          <h2 className="text-[10px] text-white/30 uppercase tracking-wider">Folders</h2>
          <div className="flex flex-wrap gap-2">
            {folders.map((f) => (
              <div key={f.id} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded px-3 py-1.5">
                <span className="text-xs text-white/70">{f.name}</span>
                <button onClick={() => handleDeleteFolder(f.id)} className="text-red-400/50 hover:text-red-400 text-xs">&times;</button>
              </div>
            ))}
            <div className="flex gap-1">
              <input
                value={newFolder}
                onChange={(e) => setNewFolder(e.target.value)}
                placeholder="New folder"
                className="w-28 bg-white/5 border border-white/10 rounded px-2 py-1 text-xs outline-none focus:border-blue-500/50"
                onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
              />
              <button onClick={handleCreateFolder} className="px-2 py-1 bg-white/10 rounded text-xs hover:bg-white/20 transition-colors">+</button>
            </div>
          </div>
        </div>

        {/* PDFs list */}
        <div className="space-y-2">
          <h2 className="text-[10px] text-white/30 uppercase tracking-wider">PDFs ({pdfs.length})</h2>
          {pdfs.length === 0 && (
            <p className="text-xs text-white/20 py-8 text-center">Upload a PDF to get started</p>
          )}
          <div className="space-y-1">
            {pdfs.map((pdf) => (
              <div key={pdf.id} className="flex items-center gap-3 bg-white/[0.02] border border-white/5 rounded px-3 py-2 hover:border-white/10 transition-colors">
                <div className="flex-1 min-w-0">
                  {editTitle?.id === pdf.id ? (
                    <input
                      autoFocus
                      defaultValue={editTitle.val}
                      className="w-full bg-white/10 border border-white/20 rounded px-2 py-0.5 text-xs outline-none"
                      onBlur={(e) => handleRename(pdf.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRename(pdf.id, e.currentTarget.value);
                        if (e.key === "Escape") setEditTitle(null);
                      }}
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <span
                        className="text-sm text-white/80 truncate cursor-pointer hover:text-blue-400 transition-colors"
                        onClick={() => {
                          const url = `${window.location.origin}/view/${pdf.id}`;
                          window.open(url, "_blank");
                        }}
                      >
                        {pdf.title}
                      </span>
                      <span className="text-[10px] text-white/20">{folders.find(f => f.id === pdf.folder_id)?.name}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/view/${pdf.id}`);
                    }}
                    className="text-[10px] text-blue-400/50 hover:text-blue-400 transition-colors"
                    title="Copy share link"
                  >
                    Share
                  </button>
                  <button
                    onClick={() => setEditTitle({ id: pdf.id, val: pdf.title })}
                    className="text-[10px] text-white/30 hover:text-white/60 transition-colors"
                  >
                    Rename
                  </button>
                  <button
                    onClick={() => handleDelete(pdf.id, pdf.file_path)}
                    className="text-[10px] text-red-400/50 hover:text-red-400 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}