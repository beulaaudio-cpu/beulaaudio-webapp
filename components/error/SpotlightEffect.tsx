"use client";

import React from "react";
import { motion } from "framer-motion";

interface SpotlightEffectProps {
  color?: string;
  count?: number;
}

/**
 * SpotlightEffect — Moving spotlight beams that sweep across the background.
 * Used to create atmospheric stage lighting on error pages.
 */
export function SpotlightEffect({ color = "#ffaf37", count = 3 }: SpotlightEffectProps) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-[120px]"
          style={{
            width: "400px",
            height: "400px",
            background: `radial-gradient(circle, ${color}33 0%, transparent 70%)`,
            top: `${-200 + i * 150}%`,
            left: `${-200 + i * 100}%`,
          }}
          animate={{
            x: [-100, 100, -100],
            y: [-100, 100, -100],
          }}
          transition={{
            duration: 15 + i * 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export default SpotlightEffect;
