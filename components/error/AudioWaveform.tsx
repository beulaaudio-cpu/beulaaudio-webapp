"use client";

import React from "react";
import { motion } from "framer-motion";

interface AudioWaveformProps {
  className?: string;
  height?: number;
  count?: number;
}

/**
 * AudioWaveform — Animated audio waveform visualization.
 * Used on 404 page to represent a broken/lost signal.
 * Bars animate independently to simulate audio signal.
 */
export function AudioWaveform({
  className = "",
  height = 120,
  count = 16,
}: AudioWaveformProps) {
  return (
    <div
      className={`flex items-end gap-1 justify-center ${className}`}
      style={{ height }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const baseHeight = [20, 60, 35, 80, 25, 50, 40, 90, 30, 70, 45, 55, 20, 65, 30, 50][i] || 40;
        return (
          <motion.div
            key={i}
            className="w-1.5 rounded-t bg-gradient-to-t from-[#ffaf37] to-[#ffaf37]/30"
            style={{ height: `${baseHeight}px` }}
            animate={{
              height: [baseHeight, baseHeight * 1.6, baseHeight * 0.6, baseHeight * 1.3, baseHeight],
            }}
            transition={{
              duration: 0.6 + i * 0.05,
              repeat: Infinity,
              delay: i * 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        );
      })}
    </div>
  );
}

export default AudioWaveform;
