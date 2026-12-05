"use client";

import React from "react";
import { motion } from "framer-motion";
import { Settings, Mic2, Speaker, Clock } from "lucide-react";
import { ErrorShell } from "@/components/error/ErrorShell";
import { ErrorActions } from "@/components/error/ErrorActions";
import { SoundMeter } from "@/components/error/SoundMeter";

export default function Maintenance() {
  const handleRefresh = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  const handleContact = () => {
    if (typeof window !== "undefined") {
      window.location.href = "mailto:beulaaudio@gmail.com";
    }
  };

  return (
    <ErrorShell>
      {/* Soundcheck - stage preparation */}
      <div className="mb-8 flex items-center justify-center gap-4">
        <div className="w-24 h-24 rounded-2xl border border-[#ffaf37]/30 bg-black/50 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 blur-[40px] bg-[#ffaf37]/15 opacity-60 animate-pulse" />
          <Speaker className="w-10 h-10 text-[#ffaf37]" />
          <Settings className="w-6 h-6 text-[#ffaf37]/60 absolute -top-2 -right-2 animate-spin" />
        </div>
      </div>

      {/* Error code */}
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <span className="font-sans font-extrabold text-6xl md:text-8xl tracking-tight text-white">
          MT<span className="text-[#ffaf37]">CE</span>NANCE
        </span>
      </motion.div>

      {/* Status label */}
      <div className="flex items-center justify-center gap-2 mb-10">
        <motion.span
          className="w-2 h-2 rounded-full bg-[#ffaf37]"
          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[#ffaf37]">
          SOUNDCHECK IN PROGRESS
        </span>
      </div>

      {/* Sound meter - active soundcheck */}
      <div className="mb-10">
        <SoundMeter active color="#ffaf37" />
      </div>

      {/* Subtitle */}
      <p className="font-sans text-base sm:text-lg text-zinc-400 mb-10 max-w-md text-center leading-relaxed font-light">
        Our crew is tuning the rig and preparing the stage. We&rsquo;ll be back shortly with crystal-clear sound.
      </p>

      {/* Icon row */}
      <div className="flex items-center justify-center gap-3 mb-10">
        <Settings className="w-5 h-5 text-[#ffaf37]/40" />
        <Mic2 className="w-5 h-5 text-[#ffaf37]/40" />
        <Clock className="w-5 h-5 text-[#ffaf37]/40 animate-spin" />
      </div>

      {/* Action buttons */}
      <ErrorActions actions={[
        { label: "REFRESH PAGE", onClick: handleRefresh, variant: "primary", icon: <Clock className="w-4 h-4" /> },
        { label: "CONTACT US", onClick: handleContact, variant: "ghost", icon: <Speaker className="w-4 h-4" /> },
      ]} />
    </ErrorShell>
  );
}