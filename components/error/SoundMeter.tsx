"use client";

import React from "react";
import { motion } from "framer-motion";

interface SoundMeterProps {
  className?: string;
  color?: string;
  active?: boolean;
}

/**
 * SoundMeter — Simple VU meter visualization.
 * Used on maintenance and offline pages.
 */
export function SoundMeter({
  className = "",
  active = true,
}: SoundMeterProps) {
  return (
    <div className={`flex items-end gap-1 ${className}`} style={{ height: 80 }}>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <motion.div
          key={i}
          className="w-1.5 rounded-t bg-[#ffaf37] opacity-60"
          style={{
            height: `${[30, 60, 40, 80, 50, 70, 35, 65][i - 1]}px`,
          }}
          animate={
            active
              ? {
                  height: [30, 60, 40, 80, 50, 70, 35, 65][i - 1],
                }
              : { height: [30, 60, 40, 80, 50, 70, 35, 65][i - 1] }
          }
          transition={{
            duration: 0.4 + i * 0.06,
            repeat: Infinity,
            delay: i * 0.05,
          }}
        />
      ))}
    </div>
  );
}

export default SoundMeter;
