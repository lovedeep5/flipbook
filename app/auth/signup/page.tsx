"use client";

import { useState, useRef } from "react";
import { signup } from "../actions";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await signup(fd);
    setLoading(false);
    if (res?.error) return setError(res.error);
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#0a0a0f] p-4">
      <form ref={ref} onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
        <div className="text-center space-y-1">
          <h1 className="text-lg font-mono tracking-widest text-white/80 uppercase">Sign Up</h1>
          <p className="text-xs font-mono text-white/30">Create your account</p>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-800/40 rounded px-3 py-2 text-xs font-mono text-red-300">
            {error}
          </div>
        )}

        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full bg-white/5 border border-white/10 rounded px-3 py-2.5 text-sm text-white placeholder-white/20 font-mono outline-none focus:border-blue-500/50 transition-colors"
        />

        <input
          name="password"
          type="password"
          placeholder="Password (min 8 chars, upper, lower, number, special)"
          required
          className="w-full bg-white/5 border border-white/10 rounded px-3 py-2.5 text-sm text-white placeholder-white/20 font-mono outline-none focus:border-blue-500/50 transition-colors"
        />

        <div className="text-[10px] font-mono text-white/20 leading-relaxed">
          Password must be: 8+ characters, uppercase, lowercase, number, and a special character.
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-sm font-mono tracking-wider uppercase transition-all"
        >
          {loading ? "Creating..." : "Sign Up"}
        </button>

        <p className="text-center text-xs font-mono text-white/30">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-blue-400 hover:text-blue-300">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}