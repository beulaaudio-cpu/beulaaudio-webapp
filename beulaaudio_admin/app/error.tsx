"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Home, RefreshCw, AlertTriangle, Shield, Server, Database, Terminal } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setPulse((i) => (i + 1) % 3), 2500);
    return () => clearInterval(interval);
  }, []);

  const handleHome = () => {
    window.location.href = "/";
    reset();
  };

  const handleRetry = () => {
    reset();
  };

  if (!mounted) {
    return (
      <div className="min-h-dvh bg-black flex items-center justify-center">
        <div className="w-16 h-16 border-2 border-[#ffaf37]/30 rounded-full animate-spin border-t-transparent" />
      </div>
    );
  }

  return (
    <section className="min-h-dvh relative bg-black text-white flex items-center justify-center overflow-hidden p-4">
      {/* Grid background */}
      <motion.div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,175,55,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,175,55,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
        animate={{ opacity: [0.05, 0.1, 0.05] }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      {/* Central terminal-style display */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center max-w-md"
      >
        {/* Server rack visualization */}
        <motion.div
          className="relative mb-8"
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-32 h-48 mx-auto rounded-xl bg-gradient-to-b from-[#0a0a0a] to-[#1a1a1a] border border-[#ffaf37]/20 relative overflow-hidden">
            {/* Rack units */}
            <div className="absolute inset-0 flex flex-col justify-between p-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <motion.div
                  key={i}
                  className="h-5 w-full bg-gradient-to-r from-transparent via-[#ffaf37]/30 to-transparent rounded flex items-center justify-between px-2"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.1 * i, duration: 0.5 }}
                >
                  <span className="font-mono text-[8px] text-[#ffaf37]/60">UNIT {i}</span>
                  <motion.div
                    className="w-2 h-2 rounded-full bg-[#ffaf37]"
                    animate={{ opacity: pulse === (i % 3) ? 1 : 0.3 }}
                    transition={{ duration: 0.5 }}
                  />
                </motion.div>
              ))}
            </div>

            {/* Status LED strip */}
            <motion.div
              className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1"
              animate={{ x: [-5, 5, -5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              {[1, 2, 3, 4, 5].map((i) => (
                <motion.div
                  key={i}
                  className="w-1.5 h-1.5 rounded bg-[#ffaf37]"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
                />
              ))}
            </motion.div>
          </div>

          {/* Glow rings */}
          {[1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0 border border-[#ffaf37]/15 rounded-xl"
              initial={{ scale: 1, opacity: 0.4 }}
              animate={{ scale: 1.2 + i * 0.15, opacity: 0 }}
              transition={{ duration: 2 + i * 0.5, delay: i * 0.3, repeat: Infinity, ease: "easeOut" }}
            />
          ))}
        </motion.div>

        {/* Status indicator */}
        <motion.div
          className="flex items-center justify-center gap-2 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <motion.span
            className="w-2 h-2 rounded-full bg-[#ffaf37]"
            animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
          />
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[#ffaf37]/80">
            SYSTEM FAULT
          </span>
          <motion.span
            className="w-2 h-2 rounded-full bg-[#ffaf37]"
            animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.8 }}
          />
        </motion.div>

        {/* Error code */}
        <motion.div
          className="mb-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <span className="font-serif text-5xl md:text-7xl font-bold tracking-tight text-white">
            5<span className="text-[#ffaf37]">0</span>0
          </span>
        </motion.div>

        {/* Icon-only indicators */}
        <motion.div
          className="flex items-center justify-center gap-3 mb-10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <AlertTriangle className="w-6 h-6 text-[#ffaf37]/60" />
          <Server className="w-6 h-6 text-[#ffaf37]/60" />
          <Database className="w-6 h-6 text-[#ffaf37]/60" />
        </motion.div>

        {/* Action buttons */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-xs"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.7 }}
        >
          <button
            onClick={handleHome}
            className="btn-pill w-full sm:w-auto flex items-center justify-center gap-2"
            style={{ minHeight: "56px" }}
          >
            <Home className="w-5 h-5" />
            <span className="font-mono text-[11px] tracking-[0.18em] uppercase hidden sm:inline">DASHBOARD</span>
            <span className="orb"><Shield className="w-4 h-4" /></span>
          </button>
          <button
            onClick={handleRetry}
            className="btn-pill btn-pill--ghost w-full sm:w-auto flex items-center justify-center gap-2"
            style={{ minHeight: "56px" }}
          >
            <RefreshCw className="w-5 h-5" />
            <span className="font-mono text-[11px] tracking-[0.18em] uppercase hidden sm:inline">RETRY</span>
            <span className="orb"><Terminal className="w-4 h-4" /></span>
          </button>
        </motion.div>

        {/* Bottom system icons */}
        <motion.div
          className="mt-16 flex items-center justify-center gap-6 opacity-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.15 }}
          transition={{ delay: 1.5, duration: 1 }}
        >
          <Server className="w-8 h-8 text-[#ffaf37]" />
          <Database className="w-8 h-8 text-[#ffaf37]" />
          <Shield className="w-8 h-8 text-[#ffaf37]" />
        </motion.div>
      </motion.div>

      {/* Corner brackets */}
      <div className="absolute top-6 left-6 w-24 h-24 border-t-2 border-l-2 border-[#ffaf37]/30 pointer-events-none" />
      <div className="absolute top-6 right-6 w-24 h-24 border-t-2 border-r-2 border-[#ffaf37]/30 pointer-events-none" />
      <div className="absolute bottom-6 left-6 w-24 h-24 border-b-2 border-l-2 border-[#ffaf37]/30 pointer-events-none" />
      <div className="absolute bottom-6 right-6 w-24 h-24 border-b-2 border-r-2 border-[#ffaf37]/30 pointer-events-none" />
    </section>
  );
}