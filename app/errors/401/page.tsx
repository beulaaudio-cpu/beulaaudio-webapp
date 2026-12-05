"use client";

import React from "react";
import { motion } from "framer-motion";
import { Lock, Mic2, User, Sliders, ArrowRight } from "lucide-react";
import { ErrorShell } from "@/components/error/ErrorShell";
import { ErrorActions } from "@/components/error/ErrorActions";
import { SoundMeter } from "@/components/error/SoundMeter";
import { SpotlightEffect } from "@/components/error/SpotlightEffect";

const navigateTo = (url: string) => {
  if (typeof window !== "undefined") {
    window.location.href = url;
  }
};

export default function Unauthorized() {
  const handleSignIn = () => navigateTo("/");
  const handleHome = () => navigateTo("/");

  return (
    <ErrorShell>
      <SpotlightEffect color="#ffaf37" count={2} />

      <div className="mb-8 flex items-center justify-center gap-4">
        <div className="w-24 h-24 rounded-2xl border border-[#ffaf37]/30 bg-black/50 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 blur-[40px] bg-[#ffaf37]/15 opacity-60 animate-pulse" />
          <Mic2 className="w-10 h-10 text-[#ffaf37]" />
          <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 border-2 border-black flex items-center justify-center text-[10px] font-bold text-white animate-pulse">
            !
          </div>
        </div>
      </div>

      <motion.div
        className="mb-6"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <span className="font-sans font-extrabold text-6xl md:text-8xl tracking-tight text-white">
          4<span className="text-[#ffaf37]">0</span>1
        </span>
      </motion.div>

      <div className="flex items-center justify-center gap-2 mb-10">
        <motion.span
          className="w-2 h-2 rounded-full bg-[#ffaf37]"
          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[#ffaf37]">
          AUTHENTICATION REQUIRED
        </span>
      </div>

      <div className="mb-10">
        <SoundMeter active color="#ffaf37" />
      </div>

      <p className="font-sans text-base sm:text-lg text-zinc-400 mb-10 max-w-md text-center leading-relaxed font-light">
        The DJ booth is locked. Sign in to access your booking and track your event.
      </p>

      <div className="flex items-center justify-center gap-3 mb-10">
        <Lock className="w-5 h-5 text-[#ffaf37]/40" />
        <Mic2 className="w-5 h-5 text-[#ffaf37]/40" />
        <Sliders className="w-5 h-5 text-[#ffaf37]/40" />
      </div>

      <ErrorActions actions={[
        { label: "SIGN IN", onClick: handleSignIn, variant: "primary", icon: <User className="w-4 h-4" /> },
        { label: "RETURN HOME", onClick: handleHome, variant: "ghost", icon: <ArrowRight className="w-4 h-4" /> },
      ]} />
    </ErrorShell>
  );
}