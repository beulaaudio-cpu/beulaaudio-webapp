"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Home, Compass, Search, Radio, Music } from "lucide-react";
import { ErrorShell } from "@/components/error/ErrorShell";
import { ErrorActions } from "@/components/error/ErrorActions";
import { AudioWaveform } from "@/components/error/AudioWaveform";

const navigateTo = (url: string) => {
  if (typeof window !== "undefined") {
    window.location.href = url;
  }
};

export default function NotFound() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleHome = () => navigateTo("/");
  const handleBack = () => {
    if (typeof window !== "undefined") {
      window.history.back();
    }
  };
  const handleContact = () => navigateTo("mailto:beulaaudio@gmail.com");

  if (!mounted) {
    return (
      <div className="min-h-dvh bg-black flex items-center justify-center">
        <div className="w-16 h-16 border-2 border-[#ffaf37]/30 rounded-full animate-spin border-t-transparent" />
      </div>
    );
  }

  return (
    <ErrorShell>
      <div className="mb-8 flex items-center justify-center gap-4">
        <div className="w-24 h-24 rounded-2xl border border-[#ffaf37]/20 bg-black/40 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 blur-[40px] bg-[#ffaf37]/10 opacity-50 animate-pulse" />
          <Music className="w-10 h-10 text-[#ffaf37]" />
        </div>
      </div>

      <div className="mb-10">
        <AudioWaveform height={140} count={20} />
      </div>

      <div className="flex items-center justify-center gap-2 mb-10">
        <motion.span
          className="w-2 h-2 rounded-full bg-[#ffaf37]"
          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[#ffaf37]">
          SIGNAL LOST
        </span>
      </div>

      <motion.div
        className="mb-6"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <span className="font-sans font-extrabold text-6xl md:text-8xl tracking-tight text-white">
          4<span className="text-[#ffaf37]">0</span>4
        </span>
      </motion.div>

      <p className="font-sans text-base sm:text-lg text-zinc-400 mb-10 max-w-md text-center leading-relaxed font-light">
        The track you&rsquo;re looking for can&rsquo;t be found. The signal has been lost.
      </p>

      <div className="flex items-center justify-center gap-3 mb-10">
        <Compass className="w-5 h-5 text-[#ffaf37]/40" />
        <Search className="w-5 h-5 text-[#ffaf37]/40" />
        <Radio className="w-5 h-5 text-[#ffaf37]/40" />
      </div>

      <ErrorActions actions={[
        { label: "RETURN HOME", onClick: handleHome, variant: "primary", icon: <Home className="w-4 h-4" /> },
        { label: "GO BACK", onClick: handleBack, variant: "ghost", icon: <Compass className="w-4 h-4" /> },
        { label: "CONTACT US", onClick: handleContact, variant: "ghost", icon: <Music className="w-4 h-4" /> },
      ]} />
    </ErrorShell>
  );
}