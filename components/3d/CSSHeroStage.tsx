"use client";

import React, { useEffect } from "react";
import { Music2, Mic, Headphones, Speaker } from "lucide-react";

export function CSSHeroStage({
  className = "",
  isActive = true,
  onLoaded,
}: {
  className?: string;
  isActive?: boolean;
  onLoaded?: () => void;
}) {
  // Notify parent when the 3D hero stage has mounted so the loading screen can clear
  useEffect(() => {
    onLoaded?.();
  }, [onLoaded]);

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={{ backgroundColor: "#000000" }}
    >
      {/* Ambient stage glow — large, prominent */}
      <div className="absolute inset-0 -z-1 bg-amber-950/40 blur-[100px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-amber-500/10 blur-[80px] -z-1" />

      {/* Spotlight 1 — top-left, sweeping */}
      <div className="absolute -left-20 -top-30 w-64 h-64 rounded-full bg-amber-500/35 blur-[80px] animate-[spotlight-1_8s_ease-in-out_infinite]" />

      {/* Spotlight 2 — bottom-right, sweeping */}
      <div className="absolute -right-30 -bottom-50 w-80 h-80 rounded-full bg-amber-500/25 blur-[80px] animate-[spotlight-2_6s_ease-in-out_infinite]" />

      {/* Spotlight 3 — top-center */}
      <div className="absolute top-10 left-40% w-32 h-32 rounded-full bg-amber-500/20 blur-[60px] animate-[spotlight-3_4s_ease-in-out_infinite]" />

      {/* Center glow behind brand text */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-amber-500/5 blur-[100px] -z-1" />

      {/* Floating equipment icons */}
      <div className="absolute inset-0 flex items-center justify-center gap-8 pointer-events-none">
        <div className="flex flex-col items-center gap-2">
          <div className="w-20 h-20 rounded-full bg-amber-400/25 border border-amber-500/40 flex items-center justify-center shadow-[0_0_50px_rgba(251,191,36,0.6)] animate-pulse">
            <Music2 className="w-10 h-10 text-amber-300" />
          </div>
          <span className="text-[11px] text-amber-400/70 font-mono font-bold tracking-wider">VRX Line Array</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="w-18 h-20 rounded-full bg-violet-500/25 border border-violet-500/40 flex items-center justify-center shadow-[0_0_50px_rgba(139,92,246,0.4)] animate-pulse">
            <Mic className="w-10 h-10 text-violet-300" />
          </div>
          <span className="text-[11px] text-violet-300/70 font-mono font-bold tracking-wider">Wireless Mic</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="w-20 h-18 rounded-full bg-emerald-500/25 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_50px_rgba(34,197,94,0.4)] animate-pulse">
            <Speaker className="w-10 h-10 text-emerald-300" />
          </div>
          <span className="text-[11px] text-emerald-300/70 font-mono font-bold tracking-wider">Bass Speaker</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="w-18 h-18 rounded-full bg-rose-500/25 border border-rose-500/40 flex items-center justify-center shadow-[0_0_50px_rgba(244,63,94,0.4)] animate-pulse">
            <Headphones className="w-10 h-10 text-rose-300" />
          </div>
          <span className="text-[11px] text-rose-300/70 font-mono font-bold tracking-wider">Monitor</span>
        </div>
      </div>

      {/* Subtitle text overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center bottom-10 text-center px-4">
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight">BEULA AUDIO</h1>
        <p className="text-zinc-400 text-sm mt-2 max-w-md text-shadow-md">
          Professional event audio & production for weddings, festivals, corporate galas, and live concerts.
        </p>
      </div>
    </div>
  );
}

export default CSSHeroStage;
