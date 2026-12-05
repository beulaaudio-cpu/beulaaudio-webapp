"use client";

import React from "react";
import { motion } from "framer-motion";

interface ErrorShellProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * ErrorShell — Common wrapper for all Beula Audio error pages.
 * Provides:
 *   - film-grain texture overlay
   - stage-vignette radial gradient
   - Corner brackets (amber)
   - Bottom spectrum bars (animated)
   - Central content area with max-width constraint
 */
export function ErrorShell({ children, className }: ErrorShellProps) {
  return (
    <section className={`min-h-dvh relative bg-black text-white overflow-hidden p-4 ${className ?? ""}`}>
      {/* Film grain texture */}
      <div className="film-grain" aria-hidden="true" />
      {/* Stage vignette */}
      <div className="stage-vignette" aria-hidden="true" />

      {/* Subtle grid background */}
      <div
        className="absolute inset-0 opacity-4 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,175,55,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,175,55,0.02) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Central content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`relative z-10 flex flex-col items-center text-center max-w-md mx-auto ${className ?? ""}`}
      >
        {children}
      </motion.div>

      {/* Bottom spectrum bars */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl flex items-end gap-2 px-4 pb-6 pointer-events-none opacity-30">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
          <motion.div
            key={i}
            className="w-1.5 rounded-t bg-gradient-to-t from-[#ffaf37] to-[#ffaf37]/30"
            style={{
              height: `${[15, 45, 25, 65, 20, 55, 35, 75, 28, 60, 40, 80][i - 1]}px`,
            }}
            animate={{
              height: [15, 45, 25, 65, 20, 55, 35, 75, 28, 60, 40, 80][i - 1],
            }}
            transition={{
              duration: 0.4 + i * 0.08,
              repeat: Infinity,
              delay: i * 0.06,
            }}
          />
        ))}
      </div>

      {/* Corner brackets */}
      <div className="absolute top-6 left-6 w-20 h-20 border-t-2 border-l-2 border-[#ffaf37]/20 pointer-events-none" />
      <div className="absolute top-6 right-6 w-20 h-20 border-t-2 border-r-2 border-[#ffaf37]/20 pointer-events-none" />
      <div className="absolute bottom-6 left-6 w-20 h-20 border-b-2 border-l-2 border-[#ffaf37]/20 pointer-events-none" />
      <div className="absolute bottom-6 right-6 w-20 h-20 border-b-2 border-r-2 border-[#ffaf37]/20 pointer-events-none" />
    </section>
  );
}

export default ErrorShell;
