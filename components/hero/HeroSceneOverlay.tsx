"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Music2, Sliders } from "lucide-react";
import { useLanguage } from "../../lib/i18n/LanguageContext";
import { getSiteSettings, DEFAULT_SETTINGS, SiteSettings } from "../../lib/firestore/settings";

interface HeroSceneOverlayProps {
  onExplore: () => void;
  onCustomBuild?: () => void;
}

export function HeroSceneOverlay({
  onExplore,
  onCustomBuild,
}: HeroSceneOverlayProps) {
  const { dict } = useLanguage();
  const [, setSiteSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    getSiteSettings().then(setSiteSettings);
  }, []);

  return (
    <div className="relative w-full min-h-dvh flex flex-col justify-between pt-28 pb-12 px-6 md:px-14 lg:px-16 pointer-events-none select-none z-10">
      {/* Top spacer */}
      <div className="h-8" />

      {/* Main Hero Header */}
      <div className="my-auto max-w-xl lg:max-w-xl pointer-events-auto pt-6 -ml-2">
        {/* Organic brand mark — hand-drawn style accent */}
        <div className="mb-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-amber-400/60 bg-black/40 backdrop-blur-sm flex items-center justify-center text-amber-400 text-xl drop-shadow-[0_0_15px_rgba(245,158,11,0.4)] rotate-[-3deg]">
            <Music2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono block mb-0.5">
              Est. 2024 · Chennai
            </span>
            <span className="text-xs font-mono text-amber-300/70 tracking-tighter">
              Live Sound & Stage Engineering
            </span>
          </div>
        </div>

        {/* Title — handcrafted serif typography */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mb-3"
        >
          <h1 className="font-serif text-5xl sm:text-7xl md:text-8xl lg:text-8xl xl:text-9xl text-white leading-[0.9] tracking-tighter italic drop-shadow-[0_8px_20px_rgba(0,0,0,0.6)]">
            {dict.brandName}
          </h1>
        </motion.div>

        {/* Subtle amber underline accent */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "60px" }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="h-1 bg-amber-400 rounded-full w-20 mb-6 opacity-80"
        />

        {/* Simplified Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2 font-sans text-base sm:text-lg text-zinc-300 leading-relaxed font-light max-w-md"
        >
          {dict.heroSubheadline}
        </motion.p>

        {/* Handcrafted CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-wrap items-center gap-4"
        >
          <button
            onClick={onExplore}
            className="relative px-9 py-3.5 rounded-full bg-amber-400 text-black text-xs font-bold uppercase tracking-wider overflow-hidden group transition-all duration-300 active:scale-95 hover:scale-[1.02] shadow-[0_0_20px_rgba(245,158,11,0.35)]"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Music2 className="w-4 h-4" />
              <span>{dict.heroExploreBtn}</span>
            </span>
            {/* Organic shimmer effect */}
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
          </button>

          {onCustomBuild && (
            <button
              onClick={onCustomBuild}
              className="relative px-9 py-3.5 rounded-full border border-white/20 bg-black/40 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider hover:border-amber-400/70 hover:bg-white/10 group transition-all duration-300 active:scale-95 hover:scale-[1.02]"
            >
              <span className="relative z-10 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                <span>{dict.heroCustomBtn}</span>
              </span>
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            </button>
          )}
        </motion.div>

        {/* Organic noise texture overlay */}
        <div className="absolute inset-0 -z-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none" />
      </div>
    </div>
  );
}

export default HeroSceneOverlay;
