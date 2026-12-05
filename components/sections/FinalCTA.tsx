"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "../../lib/i18n/LanguageContext";

interface FinalCTAProps {
  onCheckAvailability: () => void;
  onExplorePackages: () => void;
}

export function FinalCTA({ onCheckAvailability, onExplorePackages }: FinalCTAProps) {
  const { dict } = useLanguage();

  return (
    <section className="relative py-32 px-6 md:px-16 max-w-7xl mx-auto text-center overflow-hidden">
      {/* Glow Centerpiece */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-96 bg-amber-500/[0.08] [mask-image:radial-gradient(closest-side,var(--color-ink),transparent)] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-4xl mx-auto space-y-8"
      >

        <h2 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl   text-white  leading-[0.95] ">
          {dict.finalCtaHeadline}
        </h2>

        <p className="font-sans text-base sm:text-lg text-zinc-300 max-w-xl mx-auto leading-relaxed font-light">
          {dict.finalCtaSub}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={onCheckAvailability}
            className="px-10 py-4 rounded-full bg-amber-400 text-black  text-xs font-bold    transition-[color,background-color,border-color,opacity,transform] duration-300 active:scale-95 flex items-center gap-2 "
          >
            <span>{dict.finalCtaBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={onExplorePackages}
            className="px-8 py-4 rounded-full border border-white/20 bg-black/60 backdrop-blur-md text-white  text-xs   hover:border-amber-400/60 hover:bg-white/10 transition-[color,background-color,border-color,opacity,transform] duration-300 active:scale-95 "
          >
            {dict.heroExploreBtn}
          </motion.button>
        </div>

      </motion.div>
    </section>
  );
}
