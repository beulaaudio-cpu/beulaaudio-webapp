"use client";

import React from "react";
import { useEffect, useState } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-dvh bg-black flex items-center justify-center">
        <div className="w-16 h-16 border-2 border-[#ffaf37]/30 rounded-full animate-spin border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-black flex flex-col items-center justify-center p-6 text-white">
      <div className="w-24 h-24 rounded-2xl border border-[#ffaf37]/20 bg-black/40 flex items-center justify-center relative overflow-hidden mb-8">
        <div className="absolute inset-0 blur-[40px] bg-[#ffaf37]/10 opacity-50 animate-pulse" />
        <svg
          className="w-12 h-12 text-[#ffaf37]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>

      <h1 className="font-sans font-extrabold text-6xl md:text-8xl tracking-tight mb-6">
        System Fault
      </h1>

      <p className="font-sans text-base sm:text-lg text-zinc-400 mb-10 max-w-md text-center leading-relaxed font-light">
        Something went wrong on our end. The audio engine encountered an unexpected error.
      </p>

      <button
        onClick={() => {
          reset();
        }}
        className="px-8 py-3.5 rounded-full bg-amber-400 text-black text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:scale-[1.02] active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.3)] italic"
      >
        Try Again
      </button>

      {process.env.NODE_ENV === "development" && (
        <details className="mt-8 text-left max-w-2xl text-xs text-zinc-500">
          <summary className="cursor-pointer text-amber-400 mb-4">Error Details</summary>
          <pre className="bg-black/20 p-4 rounded-lg overflow-x-auto">{error.message}</pre>
          {error.digest && (
            <div className="mt-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-600">
                Digest: {error.digest}
              </span>
            </div>
          )}
        </details>
      )}
    </div>
  );
}
