"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBlockedUsers, unblockUser, resetUserPassword } from "./actions";

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetEmail, setResetEmail] = useState("");
  const router = useRouter();

  useEffect(() => {
    getBlockedUsers().then((data) => {
      if ("error" in data) return router.push("/dashboard");
      setUsers(data.users);
      setLoading(false);
    });
  }, [router]);

  const handleUnblock = async (email: string) => {
    await unblockUser(email);
    setUsers((u) => u.filter((x) => x.email !== email));
  };

  const handleReset = async () => {
    if (!resetEmail.trim()) return;
    const res = await resetUserPassword(resetEmail.trim());
    if (res.ok) setResetEmail("");
    else alert(res.error);
  };

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#0a0a0f]">
        <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#0a0a0f] text-white font-mono">
      <header className="flex items-center justify-between px-4 h-14 border-b border-white/5">
        <h1 className="text-xs tracking-widest uppercase text-yellow-500/60">Admin Panel</h1>
        <button onClick={() => router.push("/dashboard")} className="text-[10px] text-white/30 hover:text-white/60 transition-colors">
          Back to Dashboard
        </button>
      </header>

      <div className="max-w-2xl mx-auto p-4 space-y-8">
        {/* Blocked users */}
        <div className="space-y-3">
          <h2 className="text-[10px] text-white/30 uppercase tracking-wider">Blocked Users</h2>
          {users.length === 0 && (
            <p className="text-xs text-white/20 py-4 text-center">No blocked users</p>
          )}
          {users.map((u) => (
            <div key={u.email} className="flex items-center justify-between bg-white/[0.02] border border-white/5 rounded px-3 py-2">
              <span className="text-xs text-white/70">{u.email}</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-red-400/60">{u.attempts} failed attempts</span>
                <button
                  onClick={() => handleUnblock(u.email)}
                  className="text-[10px] text-blue-400/50 hover:text-blue-400 transition-colors"
                >
                  Unblock
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Reset password */}
        <div className="space-y-3">
          <h2 className="text-[10px] text-white/30 uppercase tracking-wider">Reset User Password</h2>
          <div className="flex gap-2">
            <input
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="user@email.com"
              className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-xs outline-none focus:border-blue-500/50"
            />
            <button onClick={handleReset} className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 rounded text-xs tracking-wider uppercase transition-colors">
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}