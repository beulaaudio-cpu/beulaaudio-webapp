"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Home, Compass, Search, ArrowRight, ArrowLeft, Shield, Terminal, Settings } from "lucide-react";

export default function AdminNotFound() {
  const [mounted, setMounted] = useState(false);
  const [scanAngle, setScanAngle] = useState(0);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setScanAngle((a) => (a + 1) % 360), 30);
    return () => clearInterval(interval);
  }, []);

  const handleHome = () => {
    window.location.href = "/";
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
      {/* Radar / scanning visualization */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" style={{
        background: `
          radial-gradient(ellipse at center, rgba(255,175,55,0.2) 0%, transparent 70%),
          conic-gradient(from 0deg, transparent 0deg, rgba(255,175,55,0.15) 180deg, transparent 360deg)
        `
      }} />

      {/* Rotating scan line */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300vw] h-[300vh] pointer-events-none"
        style={{
          clipPath: `polygon(50% 50%, 100% 0%, 100% 15%, 50% 50%)`,
          background: `linear-gradient(90deg, transparent, rgba(255,175,55,0.2), transparent)`,
          transformOrigin: "center center",
        }}
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      />

      {/* Concentric rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        {[1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ffaf37]/10"
            style={{ width: `${i * 80}px`, height: `${i * 80}px` }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.3 }}
            transition={{ delay: 0.2 * i, duration: 0.8 }}
          />
        ))}
      </div>

      {/* Central content */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center max-w-md"
      >
        {/* Compass / navigation display */}
        <motion.div
          className="relative mb-8"
          animate={{ rotate: [0, 1, -1, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-[#0a0a0a] to-[#1a1a1a] border border-[#ffaf37]/20 flex items-center justify-center relative overflow-hidden">
            {/* Compass */}
            <svg className="w-16 h-16 text-[#ffaf37]/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2v20M12 22v-20M2 12h20M22 12h-20" />
              <path d="M12 12l-3-3M12 12l3-3M12 12l-3 3M12 12l3 3" strokeWidth="1" opacity="0.5" />
              <circle cx="12" cy="12" r="3" fill="currentColor" />
            </svg>

            {/* Rotating needle */}
            <motion.div
              className="absolute top-1/2 left-1/2 w-0.5 h-12 -translate-x-1/2 -translate-y-full bg-[#ffaf37] rounded-t transform origin-bottom-center"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />

            {/* Signal rings */}
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="absolute inset-0 border border-[#ffaf37]/10 rounded-full"
                initial={{ scale: 1, opacity: 0.4 }}
                animate={{ scale: 1.4 + i * 0.2, opacity: 0 }}
                transition={{ duration: 2 + i * 0.5, delay: i * 0.2, repeat: Infinity, ease: "easeOut" }}
              />
            ))}
          </div>

          {/* Cardinal directions */}
          <div className="absolute inset-0 w-full h-full pointer-events-none">
            {["N", "E", "S", "W"].map((dir, i) => (
              <motion.span
                key={dir}
                className="absolute font-mono text-[10px] tracking-[0.2em] text-[#ffaf37]/40"
                style={{
                  transform: `translate(-50%, -50%) rotate(${i * 90}deg) translateY(-70px) rotate(${-i * 90}deg)`,
                  top: "50%",
                  left: "50%",
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                transition={{ delay: 0.5 + i * 0.1 }}
              >
                {dir}
              </motion.span>
            ))}
          </div>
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
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0.4, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.2 }}
          />
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[#ffaf37]/80">
            ROUTE UNDEFINED
          </span>
          <motion.span
            className="w-2 h-2 rounded-full bg-[#ffaf37]"
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0.4, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.8 }}
          />
        </motion.div>

        {/* 404 code */}
        <motion.div
          className="mb-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <span className="font-serif text-6xl md:text-8xl font-bold tracking-tight text-white">
            4<span className="text-[#ffaf37]">0</span>4
          </span>
        </motion.div>

        {/* Icon-only message */}
        <motion.div
          className="flex items-center justify-center gap-3 mb-10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <Compass className="w-6 h-6 text-[#ffaf37]/60" />
          <Search className="w-6 h-6 text-[#ffaf37]/60" />
          <Settings className="w-6 h-6 text-[#ffaf37]/60" />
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
            <span className="orb"><ArrowRight className="w-4 h-4" /></span>
          </button>
          <button
            onClick={() => window.history.back()}
            className="btn-pill btn-pill--ghost w-full sm:w-auto flex items-center justify-center gap-2"
            style={{ minHeight: "56px" }}
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-mono text-[11px] tracking-[0.18em] uppercase hidden sm:inline">BACK</span>
            <span className="orb"><ArrowLeft className="w-4 h-4" /></span>
          </button>
        </motion.div>

        {/* Bottom admin icons */}
        <motion.div
          className="mt-16 flex items-center justify-center gap-6 opacity-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.15 }}
          transition={{ delay: 1.5, duration: 1 }}
        >
          <Shield className="w-8 h-8 text-[#ffaf37]" />
          <Terminal className="w-8 h-8 text-[#ffaf37]" />
          <Settings className="w-8 h-8 text-[#ffaf37]" />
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