"use client";

import { useEffect, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [phase, setPhase] = useState<"init" | "logo" | "done">("init");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("logo"), 400);
    const t2 = setTimeout(() => setPhase("done"), 2400);
    const t3 = setTimeout(onComplete, 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center jarvis-bg transition-opacity duration-700 ${phase === "done" ? "opacity-0 pointer-events-none" : "opacity-100"}`}
    >
      {/* Grid scan line */}
      <div className="scan-line" />

      {/* Glow rings */}
      <div className="glow-ring" style={{ animationDelay: "0s" }} />
      <div className="glow-ring" style={{ width: 450, height: 450, animationDelay: "0.8s" }} />

      {/* Corner brackets */}
      <div className="corner-bracket tl" />
      <div className="corner-bracket tr" />
      <div className="corner-bracket bl" />
      <div className="corner-bracket br" />

      {/* Center content */}
      <div className="relative flex flex-col items-center gap-6">
        <div
          className={`transition-all duration-1000 ${phase === "init" ? "opacity-0 blur-xl scale-75" : "opacity-100 blur-none scale-100"}`}
          style={{ filter: phase === "logo" ? "drop-shadow(0 0 30px rgba(59, 130, 246, 0.5))" : "none" }}
        >
          {/* ponytail: use native img instead of next/image to avoid layout shift delay */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Logo"
            className="w-32 h-32 md:w-40 md:h-40 object-contain"
          />
        </div>

        <div
          className={`flex flex-col items-center gap-1 transition-all duration-700 delay-300 ${phase === "init" ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}`}
        >
          <span className="text-xs md:text-sm font-mono tracking-[0.3em] text-blue-400/60 uppercase">
            Initializing
          </span>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-blue-500/60 animate-pulse"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom status */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center">
        <span
          className={`font-mono text-[10px] tracking-[0.2em] text-blue-500/30 transition-opacity duration-500 ${phase !== "init" ? "opacity-100" : "opacity-0"}`}
        >
          SYSTEM ONLINE
        </span>
      </div>
    </div>
  );
}