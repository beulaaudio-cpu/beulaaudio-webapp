"use client";

import React from "react";
import { motion } from "framer-motion";

interface GlitchTextProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * GlitchText — Text with CSS glitch effect.
 * Used on 500 error page to simulate audio system malfunction.
 * Only activates on hover/static — does not autoplay excessively.
 */
export function GlitchText({
  children,
  className = "",
}: GlitchTextProps) {
  return (
    <motion.div
      className={`relative inline-block ${className}`}
      initial={{ scale: 0.95 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Main text */}
      <span className="relative z-10 text-white">{children}</span>

      {/* Glitch duplicate layers */}
      <span
        className="absolute left-0 top-0 w-full h-full text-[#ffaf37] z-0"
        style={{
          clipPath: "polygon(0 0, 100% 0, 100% 45%, 0 45%)",
          transform: "translate(-2px, 2px)",
          opacity: 0.6,
        }}
      >
        {children}
      </span>
      <span
        className="absolute left-0 top-0 w-full h-full text-white z-0"
        style={{
          clipPath: "polygon(0 55%, 100% 55%, 100% 100%, 0 100%)",
          transform: "translate(2px, -2px)",
          opacity: 0.6,
        }}
      >
        {children}
      </span>

      {/* Glitch animation on hover */}
      <motion.div
        className="absolute inset-0 bg-black pointer-events-none"
        animate={{
          opacity: [0, 0.3, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          times: [0, 0.1, 1],
        }}
        style={{
          mixBlendMode: "difference",
        }}
      />
    </motion.div>
  );
}

export default GlitchText;
