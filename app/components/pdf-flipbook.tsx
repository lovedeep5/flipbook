"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import ReactPageFlip from "react-pageflip";

if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
}

export default function PdfFlipbook({ file }: { file: string }) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageDims, setPageDims] = useState<{ w: number; h: number } | null>(null);
  const [flipKey, setFlipKey] = useState(0);
  const flipRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [baseSize, setBaseSize] = useState({ w: 400, h: 500 });
  const [zoom, setZoom] = useState(1);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        flipRef.current?.pageFlip()?.flipNext();
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        flipRef.current?.pageFlip()?.flipPrev();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const pages = useMemo(
    () => (numPages ? Array.from({ length: numPages }, (_, i) => i + 1) : []),
    [numPages],
  );

  const onDocLoad = useCallback(({ numPages: np }: { numPages: number }) => {
    setNumPages(np);
  }, []);

  const onPageLoad = useCallback((p: { width: number; height: number }) => {
    if (!pageDims) setPageDims({ w: p.width, h: p.height });
  }, [pageDims]);

  // Calculate page size from viewport and PDF aspect ratio
  useEffect(() => {
    if (!pageDims) return;
    const calc = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const navH = 64;
      const pad = 24;
      const availH = vh - navH - pad * 2;
      const availW = vw - pad * 2;

      const aspect = pageDims.w / pageDims.h;
      let ph = availH * 0.85;
      let pw = ph * aspect;

      // If two pages side by side would overflow width, shrink
      if (pw * 2 > availW * 0.95) {
        pw = (availW * 0.95) / 2;
        ph = pw / aspect;
      }

      // If cover alone is too wide, shrink
      if (pw > availW * 0.9) {
        pw = availW * 0.9;
        ph = pw / aspect;
      }

      setBaseSize({ w: Math.round(pw), h: Math.round(ph) });
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [pageDims]);

  const pageSize = {
    w: Math.round(baseSize.w * zoom),
    h: Math.round(baseSize.h * zoom),
  };

  // Rebuild flipbook when pages or size changes
  useEffect(() => {
    setFlipKey((k) => k + 1);
  }, [pages.length, pageSize.w, pageSize.h]);

  if (!numPages || !pageDims) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#0a0a0f]">
        <div className="absolute opacity-0 pointer-events-none">
          <Document file={file} onLoadSuccess={onDocLoad}>
            <Page pageNumber={1} onLoadSuccess={onPageLoad} renderTextLayer={false} renderAnnotationLayer={false} />
          </Document>
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          <span className="text-xs font-mono tracking-widest text-blue-400/40 uppercase">Loading</span>
        </div>
      </div>
    );
  }

  const scale = Math.min(pageSize.w / pageDims.w, pageSize.h / pageDims.h);

  return (
    <div className="flex flex-1 flex-col bg-[#0a0a0f] overflow-hidden" ref={containerRef}>
      <div className="flex-1 flex items-start justify-center p-3 overflow-auto no-scrollbar">
        <div className="book-shadow rounded-lg my-auto" key={flipKey}>
          <ReactPageFlip
            ref={flipRef}
            key={flipKey}
            className=""
            style={{}}
            width={pageSize.w}
            height={pageSize.h}
            size="fixed"
            startPage={0}
            minWidth={100}
            maxWidth={2000}
            minHeight={150}
            maxHeight={2500}
            drawShadow
            flippingTime={600}
            usePortrait={false}
            startZIndex={1}
            autoSize={false}
            maxShadowOpacity={0.5}
            showCover
            mobileScrollSupport
            clickEventForward
            useMouseEvents
            swipeDistance={30}
            showPageCorners
            disableFlipByClick={false}
          >
            {pages.map((pn, idx) => {
              const isCover = idx === 0 || idx === pages.length - 1;
              return (
                <div
                  key={pn}
                  className={`flex items-center justify-center overflow-hidden ${
                    isCover
                      ? "bg-[#12121e] border-2 border-blue-900/20 rounded-sm"
                      : "bg-[#1a1a24]"
                  }`}
                >
                  <Document file={file}>
                    <Page
                      pageNumber={pn}
                      scale={scale}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                    />
                  </Document>
                </div>
              );
            })}
          </ReactPageFlip>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-center gap-3 h-14 px-3 border-t border-white/5 bg-black/40 backdrop-blur-sm">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.25, +(z - 0.25).toFixed(2)))}
            className="px-2 py-1 text-[10px] font-mono text-blue-400/50 hover:text-blue-400 transition-colors"
            title="Zoom out"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
            </svg>
          </button>
          <span className="text-[10px] font-mono text-white/30 tabular-nums min-w-[32px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)))}
            className="px-2 py-1 text-[10px] font-mono text-blue-400/50 hover:text-blue-400 transition-colors"
            title="Zoom in"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
          <button
            onClick={() => setZoom(1)}
            className="px-2 py-1 text-[10px] font-mono text-white/20 hover:text-white/50 transition-colors"
            title="Reset zoom"
          >
            Fit
          </button>
        </div>

        <div className="w-px h-5 bg-white/10" />

        <button
          onClick={() => flipRef.current?.pageFlip()?.flipPrev()}
          className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-mono tracking-wider uppercase text-blue-400/60 hover:text-blue-400 transition-all"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Prev
        </button>

        <button
          onClick={() => flipRef.current?.pageFlip()?.flipNext()}
          className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-mono tracking-wider uppercase text-blue-400/60 hover:text-blue-400 transition-all"
        >
          Next
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}