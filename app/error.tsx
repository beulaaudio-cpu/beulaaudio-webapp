"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Speaker, Mic, Home, RefreshCw } from "lucide-react";
import { ErrorShell } from "@/components/error/ErrorShell";
import { ErrorActions } from "@/components/error/ErrorActions";
import { SoundMeter } from "@/components/error/SoundMeter";
import { GlitchText } from "@/components/error/GlitchText";

const navigateTo = (url: string) => {
  if (typeof window !== "undefined") {
    window.location.href = url;
  }
};

export default function GlobalError({
  reset,
}: {
  reset: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleHome = () => {
    reset();
  };

  const handleRetry = () => {
    reset();
  };

  const handleContact = () => {
    navigateTo("mailto:beulaaudio@gmail.com");
  };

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
          <Speaker className="w-10 h-10 text-[#ffaf37]" />
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-t from-transparent to-[#ffaf37]/50" />
        </div>
      </div>

      <motion.div
        className="mb-6"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <GlitchText className="font-sans font-extrabold text-6xl md:text-8xl tracking-tight">
          5<span className="text-[#ffaf37]">0</span>0
        </GlitchText>
      </motion.div>

      <div className="flex items-center justify-center gap-2 mb-10">
        <motion.span
          className="w-2 h-2 rounded-full bg-[#ffaf37]"
          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[#ffaf37]">
          SYSTEM MALFUNCTION
        </span>
      </div>

      <div className="mb-10">
        <SoundMeter active />
      </div>

      <ErrorActions actions={[
        { label: "TRY AGAIN", onClick: handleRetry, variant: "primary", icon: <RefreshCw className="w-4 h-4" /> },
        { label: "RETURN HOME", onClick: handleHome, variant: "ghost", icon: <Home className="w-4 h-4" /> },
        { label: "CONTACT SUPPORT", onClick: handleContact, variant: "ghost", icon: <Mic className="w-4 h-4" /> },
      ]} />
    </ErrorShell>
  );
}