"use client";

import { useState } from "react";
import LoadingScreen from "@/app/components/loading-screen";
import PdfFlipbook from "@/app/components/pdf-flipbook";

export default function ViewerClient({ title, url }: { title: string; url: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}
      <main
        className={`flex flex-col h-dvh w-dvw transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
      >
        <header className="flex items-center justify-between px-4 h-10 border-b border-white/5 bg-black/40 backdrop-blur-sm shrink-0">
          <span className="text-[10px] font-mono tracking-wider text-white/40 truncate">{title}</span>
        </header>
        <PdfFlipbook file={url} />
      </main>
    </>
  );
}